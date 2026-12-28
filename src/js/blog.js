// The Blog page: the topic buttons and "Show all". Without scripts every article is simply there.
(() => {
const { $, $$, calm } = LF, bar = $('[data-topics]'), tabs = $$('button', bar), topics = $$('.bt');

// a topic button leaves only its own articles, with their title right under the buttons
tabs.forEach((b, i) => b.onclick = () => {
  tabs.forEach(x => x.setAttribute('aria-pressed', x === b));
  topics.forEach((t, k) => { t.hidden = i > 0 && k !== i - 1; t.classList.toggle('only', i > 0) });
  const row = b.parentElement; row.scrollTo({ left: b.offsetLeft - (row.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  const y = scrollY + topics.find(t => !t.hidden).getBoundingClientRect().top - bar.offsetHeight - (parseFloat(getComputedStyle(bar).top) || 60);
  scrollTo({ top: y, behavior: calm || Math.abs(y - scrollY) > innerHeight ? 'instant' : 'smooth' });
});

// "Show all 31" opens the rest and moves on to the first new article; the same button closes them again
$$('[data-all]').forEach(b => {
  const t = b.closest('.bt'), words = $('span', b), all = words.textContent, cards = $$('.bc', t);
  b.onclick = () => {
    const next = cards.find(c => !c.offsetParent), open = t.classList.toggle('open');
    b.setAttribute('aria-expanded', open); words.textContent = open ? 'Show fewer' : all;
    if (open) next && $('h3 a', next).focus({ preventScroll: true }); else b.scrollIntoView({ block: 'center', behavior: 'instant' });
  };
});
})();
