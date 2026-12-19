/**
 * Timeline block.
 * Each row is one entry: first cell = date range, second cell = details
 * (role heading, company, description, bullet list). A row with a single
 * cell is treated as details only.
 */
export default function decorate(block) {
  const ol = document.createElement('ol');

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;

    const li = document.createElement('li');
    li.className = 'timeline-entry';

    const body = cells.length > 1 ? cells[1] : cells[0];
    if (cells.length > 1) {
      const date = document.createElement('p');
      date.className = 'timeline-date';
      date.textContent = cells[0].textContent.trim();
      li.append(date);
    }

    body.className = 'timeline-body';
    // first heading or fully bold paragraph becomes the entry title,
    // and a plain paragraph right after it is the company
    const title = body.querySelector('h2, h3, h4, h5, h6')
      || [...body.querySelectorAll(':scope > p')].find((p) => {
        const strong = p.querySelector('strong');
        return strong && strong.textContent.trim() === p.textContent.trim();
      });
    if (title) {
      title.classList.add('timeline-title');
      const next = title.nextElementSibling;
      if (next?.tagName === 'P' && !next.querySelector('strong')) next.classList.add('timeline-company');
    }
    li.append(body);
    ol.append(li);
  });

  block.replaceChildren(ol);

  const entries = ol.querySelectorAll('.timeline-entry');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    entries.forEach((entry) => entry.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((items) => {
    items.forEach((item) => {
      if (item.isIntersecting) {
        item.target.classList.add('is-visible');
        observer.unobserve(item.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  entries.forEach((entry) => observer.observe(entry));
}
