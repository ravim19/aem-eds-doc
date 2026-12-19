/**
 * Skills block.
 * Rows: name | value. A row with a single cell starts a new group.
 * - Skills (bars): value is a 0–100 level, shown as an animated meter.
 * - Skills (tags): value is a list (bullets or comma separated), shown as chips.
 * Without a variant, the block picks bars when every value is a number.
 */
const LEVELS = [[90, 'Expert'], [75, 'Advanced'], [50, 'Proficient'], [0, 'Familiar']];

function parseLevel(text) {
  const match = text.trim().match(/^(\d{1,3})\s*%?$/);
  return match ? Math.min(Number(match[1]), 100) : null;
}

function levelLabel(level) {
  return LEVELS.find(([min]) => level >= min)[1];
}

function listItems(cell) {
  const items = cell.querySelectorAll('li');
  if (items.length) return [...items].map((li) => li.textContent.trim());
  return cell.textContent.split(/[,·]/).map((item) => item.trim());
}

function createGroup(title) {
  const group = document.createElement('div');
  group.className = 'skills-group';
  if (title) {
    const heading = document.createElement('h3');
    heading.className = 'skills-group-title';
    heading.textContent = title;
    group.append(heading);
  }
  const list = document.createElement('ul');
  group.append(list);
  return group;
}

function createBar(name, level) {
  const li = document.createElement('li');
  li.className = 'skills-bar';
  li.style.setProperty('--level', level / 100);

  const label = document.createElement('div');
  label.className = 'skills-bar-label';
  const nameEl = document.createElement('span');
  nameEl.textContent = name;
  const levelEl = document.createElement('span');
  levelEl.className = 'skills-bar-level';
  levelEl.textContent = levelLabel(level);
  label.append(nameEl, levelEl);

  const meter = document.createElement('div');
  meter.className = 'skills-bar-track';
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', name);
  meter.setAttribute('aria-valuemin', 0);
  meter.setAttribute('aria-valuemax', 100);
  meter.setAttribute('aria-valuenow', level);
  meter.setAttribute('aria-valuetext', `${levelLabel(level)} (${level}%)`);
  const fill = document.createElement('div');
  fill.className = 'skills-bar-fill';
  meter.append(fill);

  li.append(label, meter);
  return li;
}

function createTagRow(name, cell) {
  const li = document.createElement('li');
  li.className = 'skills-tag-row';
  const title = document.createElement('p');
  title.className = 'skills-tag-title';
  title.textContent = name;
  const tags = document.createElement('ul');
  tags.className = 'skills-tags';
  listItems(cell).filter(Boolean).forEach((item) => {
    const tag = document.createElement('li');
    tag.textContent = item;
    tags.append(tag);
  });
  li.append(title, tags);
  return li;
}

export default function decorate(block) {
  const rows = [...block.children].map((row) => [...row.children]).filter((cells) => cells.length);
  const valueRows = rows.filter((cells) => cells.length > 1);

  let variant = ['bars', 'tags'].find((v) => block.classList.contains(v));
  if (!variant) {
    const allNumeric = valueRows.length
      && valueRows.every((cells) => parseLevel(cells[1].textContent) !== null);
    variant = allNumeric ? 'bars' : 'tags';
    block.classList.add(variant);
  }

  const groups = [];
  let current = null;
  rows.forEach((cells) => {
    const name = cells[0].textContent.trim();
    if (cells.length === 1 || !cells[1].textContent.trim()) {
      current = createGroup(name);
      groups.push(current);
      return;
    }
    if (!current) {
      current = createGroup();
      groups.push(current);
    }
    const list = current.querySelector('ul');
    const level = parseLevel(cells[1].textContent);
    if (variant === 'bars' && level !== null) list.append(createBar(name, level));
    else list.append(createTagRow(name, cells[1]));
  });

  block.replaceChildren(...groups.filter((group) => group.querySelector('ul').children.length));

  // bars grow in when scrolled into view
  if (variant !== 'bars') return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    block.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      block.classList.add('is-visible');
      observer.disconnect();
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  observer.observe(block);
}
