document.querySelectorAll<HTMLPreElement>('.article-body pre.astro-code').forEach(pre => {
  const code = pre.querySelector('code');
  if (!code) return;

  const frame = document.createElement('div');
  frame.className = 'code-frame';
  const bar = document.createElement('div');
  bar.className = 'code-bar';
  bar.textContent = pre.dataset.language || 'text';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.textContent = '复制代码';
  copy.setAttribute('aria-live', 'polite');
  bar.append(copy);
  pre.before(frame);
  frame.append(bar, pre);

  let timer: number;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent || '');
      copy.textContent = '已复制';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      copy.textContent = '已选中，请手动复制';
    }
    timer = window.setTimeout(() => { copy.textContent = '复制代码'; }, 2100);
  });
});

export {};
