// Activate downloads only after the actual PDF is present on the server.
// Existing Italian downloads remain available until replacement files are uploaded.
(() => {
  const links = [...document.querySelectorAll('a[data-document]')];
  const checks = new Map();
  function check(url) {
    if (!checks.has(url)) checks.set(url, fetch(url, {method:'HEAD', cache:'no-cache'}).then(response => response.ok && (response.headers.get('content-type') || '').toLowerCase().includes('pdf')).catch(() => false));
    return checks.get(url);
  }
  links.forEach(async link => {
    const url = link.dataset.document;
    if (!await check(url)) return;
    link.href = url;
    if (link.dataset.label) link.textContent = link.dataset.label;
    link.hidden = false;
    const group = link.closest('.document-links');
    if (group) group.hidden = false;
  });
})();
