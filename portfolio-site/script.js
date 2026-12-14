const timeline = document.querySelector('.timeline');
const cards = [...timeline.querySelectorAll('article')];
const track = document.createElement('div');
const fill = document.createElement('div');
track.className = 'track';
fill.className = 'fill';
timeline.append(track, fill);
document.documentElement.classList.add('js');

function update() {
  const top = cards[0].offsetTop + 34;
  const length = cards[cards.length - 1].offsetTop + 34 - top;
  const marker = window.innerHeight * 0.7;
  const drawn = marker - (timeline.getBoundingClientRect().top + top);
  track.style.top = fill.style.top = `${top}px`;
  track.style.height = `${length}px`;
  fill.style.height = `${Math.min(Math.max(drawn, 0), length)}px`;
  cards.forEach(card => {
    if (card.getBoundingClientRect().top < window.innerHeight * 0.85) card.classList.add('visible');
  });
}

window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', update);
window.addEventListener('load', update);
update();
