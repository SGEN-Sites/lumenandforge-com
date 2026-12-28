# Real photo -> page-size photo + matching depth picture (bright = near).
# No repainting: only resizing, light sharpening and measured depth.
# The depth picture holds two maps: red = how much each part moves, green = the order in which parts give way to the next photo.
#
# They are used by the Services section on Home (src/js/deep.js) and written to static/a/services: <name>.webp and <name>-depth.webp
#
# usage: python3 -I tools/depth.py <depth model .onnx> <folder with sketch.png and world.png> [only these photos, e.g. car hall]
#   model:  onnx-community/depth-anything-v2-small on Hugging Face, file onnx/model.onnx (94 MB, not kept here)
#   frames: ffmpeg -ss 0.5 / -ss 4.1 -i dist/v/animation-storytelling-1080.mp4 -frames:v 1 sketch.png / world.png
import os, sys
import cv2, numpy as np
from PIL import Image, ImageFilter

model, frames = sys.argv[1:3]
only = sys.argv[3:]
project = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(project, 'static', 'a', 'services')
src = lambda name: os.path.join(project, 'media-src', name)
SRC = {
    'dome': src('390728cfe2764d0662350befb11215d1'),
    'louvre': src('212789a4ce66d20076da54d46b41395a'),
    'sketch': os.path.join(frames, 'sketch.png'),
    'world': os.path.join(frames, 'world.png'),
    'hall': src('120ec0382e2353a16cce46642845b654'),
    'desk': src('bb807010ae5191fb2aa2e57f162edb5d'),
    'car': src('7191e68978b00469ee03b82d4e56a203'),
}
net = cv2.dnn.readNetFromONNX(model, cv2.dnn.ENGINE_NEW)
M = np.array([.485, .456, .406], 'float32')
S = np.array([.229, .224, .225], 'float32')


def infer(im, side):
    W, H = im.size
    k = side / min(W, H)
    w, h = round(W * k / 14) * 14, round(H * k / 14) * 14
    x = (np.asarray(im.resize((w, h), Image.BICUBIC), 'float32') / 255 - M) / S
    net.setInput(x.transpose(2, 0, 1)[None].astype('float32'))
    d = net.forward()[0]
    lo, hi = np.percentile(d, (.5, 99.5))
    return (d - lo) / (hi - lo)


def one_shell(d):
    # The dome's straight struts sit on one smooth shell, but the model sees only some of them, which would bend the
    # others into zigzags. So inside the dome's outline only the broad shape is kept for movement.
    n, m = d.shape[0], np.zeros(d.shape, 'float32')
    k, at = n / 704, lambda *v: tuple(round(x * n / 704) for x in v)
    cv2.ellipse(m, at(364, 358), at(255, 236), 0, 180, 360, 1, -1)   # the shell
    cv2.ellipse(m, at(364, 358), at(255, 162), 0, 0, 180, 1, -1)     # the floor and the low wall around it
    flat = cv2.morphologyEx(d, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19)))
    broad = cv2.GaussianBlur(flat * m, (0, 0), 44 * k) / np.maximum(cv2.GaussianBlur(m, (0, 0), 44 * k), 1e-3)
    m = cv2.GaussianBlur(m, (0, 0), 1.5)
    return broad * m + d * (1 - m)


# photos where something stands very close to the camera: above the first number, movement is reduced to the second
CALM = {'hall': (.4, .3), 'car': (.3, .3)}

# the two frames of the animation are full of fine detail: slightly more compression, no difference at full size
QUALITY = {'sketch': 68, 'world': 68}

os.makedirs(out, exist_ok=True)
for n, p in SRC.items():
    if only and n not in only:
        continue
    im = Image.open(p).convert('RGB')
    W, H = im.size
    k = max(1, 1500 / H) if W / H < 1.2 else max(1, 1200 / H)
    k = min(k, 1.45)
    big = im if k == 1 else im.resize((round(W * k), round(H * k)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    photo, depth = os.path.join(out, n + '.webp'), os.path.join(out, n + '-depth.webp')
    big.save(photo, quality=QUALITY.get(n, 80), method=6)
    k = 704 / max(W, H)
    z = (round(W * k), round(H * k))
    d = sum(cv2.resize(infer(im, s), z, interpolation=cv2.INTER_CUBIC) * w for s, w in ((518, .55), (784, .45)))
    d = np.clip(d, 0, 1).astype('float32')
    # let near things reach a few pixels past their edge, so what is uncovered stretches background, not faces
    d = cv2.dilate(d, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    d = cv2.GaussianBlur(d, (0, 0), 1.5)
    move = one_shell(d) if n == 'dome' else d
    if n in CALM:
        a, f = CALM[n]
        move = np.where(move > a, a + (move - a) * f, move)
    as8 = lambda x: (np.clip(x, 0, 1) * 255 + .5).astype('uint8')
    if move is d:
        Image.fromarray(as8(d)).save(depth, quality=88, method=6)
    else:
        Image.fromarray(np.dstack([as8(move), as8(d), as8(d)])).save(depth, lossless=True, quality=100, method=6)
    print(n, (W, H), '->', big.size, os.path.getsize(photo) // 1024, 'KB | depth', z, os.path.getsize(depth) // 1024, 'KB | spread', [round(float(x), 2) for x in np.percentile(d, (5, 25, 50, 75, 95))])
