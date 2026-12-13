interface Result {
  title: string;
  href: string;
  type: string;
  date: string;
  keywords: string;
  text: string;
}

const dialog = document.querySelector<HTMLDialogElement>('#search-panel')!;
const input = dialog.querySelector('input')!;
const list = dialog.querySelector('ul')!;
const status = dialog.querySelector('p')!;
const announcement = dialog.querySelector<HTMLElement>('#selection')!;
let index: Result[] | undefined;
let active = -1;

function highlight(target: HTMLElement, text: string, pattern?: RegExp) {
  if (!pattern) {
    target.textContent = text;
    return;
  }
  // Append as text, including search terms containing code or markup.
  text.split(pattern).forEach((part, i) => {
    if (i % 2 === 0) target.append(part);
    else {
      const mark = document.createElement('mark');
      mark.textContent = part;
      target.append(mark);
    }
  });
}

function showResults() {
  if (!index) return;
  const query = input.value.trim().toLowerCase();
  const terms = query.split(/\s+/);
  const escaped = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = query ? new RegExp('(' + escaped.join('|') + ')', 'gi') : undefined;
  const results = query ? index.flatMap(item => {
    const heading = item.title.toLowerCase();
    const tags = (item.type + ' ' + item.keywords).toLowerCase();
    const body = item.text.toLowerCase();
    const all = [heading, tags, body, item.date].join(' ');
    if (!terms.every(term => all.includes(term))) return [];
    const score = heading.includes(query) ? 3 : tags.includes(query) ? 2 : 1;
    const match = terms.find(term => body.includes(term));
    const offset = match ? body.indexOf(match) : -1;
    const snippet = offset >= 0 && score === 1
      ? (offset > 18 ? '…' : '') + item.text.slice(Math.max(0, offset - 18), offset + 46)
        + (offset + 46 < item.text.length ? '…' : '')
      : '';
    return [{ item, score, snippet }];
  }).sort((a, b) => b.score - a.score)
    : index.filter(item => item.type !== '微圈').slice(0, 5).map(item => ({ item, snippet: '' }));

  active = -1;
  announcement.textContent = '';
  status.textContent = query ? (results.length ? `找到 ${results.length} 条记录` : '没有找到相关内容，试试「旅行」或「AI」。') : '最近文章';
  list.replaceChildren();
  for (const { item, snippet } of results) {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = item.href;
    const name = document.createElement('strong');
    highlight(name, item.title, pattern);
    const meta = document.createElement('span');
    meta.textContent = item.type + ' · ' + item.date;
    link.append(name, meta);
    if (snippet) {
      const excerpt = document.createElement('small');
      highlight(excerpt, snippet, pattern);
      link.append(excerpt);
    }
    li.append(link);
    list.append(li);
  }
  list.parentElement!.scrollTop = 0;
}

async function openSearch() {
  if (dialog.open) return;
  dialog.showModal();
  input.value = '';
  input.focus();
  if (!index) {
    status.textContent = '正在打开索引…';
    try {
      const response = await fetch('/search.json');
      if (!response.ok) throw new Error();
      index = await response.json();
    } catch {
      status.textContent = '暂时无法载入索引，请检查网络后重新打开搜索。';
      return;
    }
  }
  showResults();
}

document.querySelectorAll('[data-search]').forEach(el => el.addEventListener('click', openSearch));
dialog.querySelector('button')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const target = event.target as HTMLElement;
  if (target === dialog || target.closest('a')) dialog.close();
});
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!document.querySelector('dialog[open]')) openSearch();
  }
});
input.addEventListener('input', showResults);
input.addEventListener('keydown', event => {
  if (event.isComposing) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
    return;
  }
  const links = list.querySelectorAll('a');
  if (!links.length) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    links[Math.max(active, 0)].click();
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    links[active]?.removeAttribute('data-active');
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    active = active < 0 && delta === -1 ? links.length - 1 : (active + delta + links.length) % links.length;
    links[active].setAttribute('data-active', '');
    announcement.textContent = `第 ${active + 1} 条，${links[active].querySelector('strong')?.textContent}`;
    links[active].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
});

export {};
