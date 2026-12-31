// Change this if your Android repository moves. It must be PUBLIC.
const REPO = 'shusanroy69-hash/Zara';
const $$ = s => [...document.querySelectorAll(s)];
const set = (k, v) => $$(`[data-f="${k}"]`).forEach(e => e.textContent = v);
$$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
$$('[data-support]').forEach(e => e.href = `https://github.com/${REPO}/issues`);

const num = r => +r.tag_name.replace(/\D/g, '');
const apk = r => r.assets.find(a => a.name.toLowerCase().endsWith('.apk'));
const mb = n => (n / 1048576).toFixed(1) + ' MB';
const day = d => new Date(d).toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'});
const ver = r => (r.name || '').match(/v(\d+(\.\d+)+)/)?.[1] || r.tag_name;
const android = n => ({21:'5.0',22:'5.1',23:'6.0',24:'7.0',25:'7.1',26:'8.0',27:'8.1',28:'9',29:'10',30:'11',31:'12',32:'12L',33:'13',34:'14',35:'15',36:'16'}[n] || '?') + ` (API ${n})`;

async function load() {
  if (!document.querySelector('[data-status]')) return;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, {cache: 'no-store', signal: AbortSignal.timeout(12000)});
    if (!res.ok) throw new Error(res.status);
    // Highest build number with an APK, the same rule the app's updater uses
    const list = (await res.json()).filter(r => !r.draft && !r.prerelease && apk(r)).sort((a, b) => num(b) - num(a));
    if (!list.length) return fail('No APK has been published yet.');
    const r = list[0], a = apk(r);
    let m = {};
    try { m = JSON.parse(r.body.match(/<!--zara (.*?)-->/s)[1]); } catch {}
    $$('[data-dl]').forEach(e => { e.href = a.browser_download_url; e.classList.remove('off'); e.removeAttribute('aria-disabled'); });
    const info = {version: ver(r), code: m.code || num(r), size: mb(a.size), date: day(r.published_at)};
    Object.entries(info).forEach(([k, v]) => set(k, v));
    if (m.package) set('package', m.package);
    set('min', m.min ? android(m.min) : 'Not listed for this release');
    set('target', m.target ? android(m.target) : 'Not listed for this release');
    set('abi', m.abi?.length ? m.abi.join(', ') : 'Not listed for this release');
    document.querySelector('[data-status]').textContent = `Version ${info.version}, ${info.size}, released ${info.date}` + (m.min ? `. Android ${android(m.min)} or later.` : '.');
    if (m.permissions?.length) verify(m.permissions);
    const ul = document.querySelector('[data-history]');
    list.forEach(x => {
      const li = document.createElement('li'), link = document.createElement('a');
      link.href = apk(x).browser_download_url;
      link.textContent = `Version ${ver(x)}`;
      li.append(link, ` (${day(x.published_at)}, ${mb(apk(x).size)})`);
      ul.append(li);
    });
  } catch {
    fail('Release information could not be loaded from GitHub. Check your connection and reload in a few minutes.');
  }
}
function fail(msg) {
  document.querySelector('[data-status]').textContent = msg;
  ['version', 'code', 'size', 'date', 'min', 'target', 'abi'].forEach(k => set(k, 'Unavailable'));
}
// Compare the written table with the permissions read from the released APK
function verify(found) {
  const known = $$('[data-perm]');
  known.forEach(e => { if (!found.includes(e.dataset.perm)) e.closest('tr').remove(); });
  const names = known.map(e => e.dataset.perm);
  const table = document.querySelector('#permissions table');
  found.filter(p => !names.includes(p)).forEach(p => {
    const row = table.insertRow();
    [p, 'Other', 'Purpose needs verification', 'Needs verification', 'Needs verification'].forEach(t => row.insertCell().textContent = t);
  });
  document.querySelector('[data-verify]').textContent = 'This list was checked against the latest released APK.';
}
load();
