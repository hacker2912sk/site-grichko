/* ИСР — подхват темы сайта для отдельных страниц (gate.html, top.html).
 * Читает из localStorage те же ключи, что и index.html (isr-theme-id, isr-custom-vars, isr-saved-themes, isr-extra-theme-cache,
 * isr-base-mode, isr-font, isr-radius, isr-stripe), и ставит цвета ДО отрисовки, поэтому вспышки светлой темы нет.
 * Подключается в <head> ПЕРЕД isr-gate.js:  <script src="/isr-theme.js"></script>
 * Новые встроенные темы, добавленные в index.html (BUILT_IN_THEMES), нужно продублировать в BASE ниже. */
(function () {
  var root = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function getJSON(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function V(a) { return { '--paper': a[0], '--paper-2': a[1], '--ink': a[2], '--ink-soft': a[3], '--yellow': a[4], '--yellow-deep': a[5], '--steel': a[6], '--steel-2': a[7], '--line': a[8], '--line-strong': a[9], '--steel-text': a[10], '--steel-text-dim': a[11] }; }
  // порядок: paper, paper-2, ink, ink-soft, yellow, yellow-deep, steel, steel-2, line, line-strong, steel-text, steel-text-dim
  var BASE = {
    light:    V(['#F3F0E6', '#EAE6D8', '#171614', '#5A5750', '#F5C400', '#B8790A', '#1E1D18', '#2B2A23', '#DBD6C6', '#171614', '#EAE6D8', '#B0AC9E']),
    dark:     V(['#18170F', '#211F16', '#EDEAE0', '#A19C8F', '#F5C400', '#B8790A', '#0D0D07', '#1A1910', '#33312A', '#3D3A30', '#EAE6D8', '#B0AC9E']),
    midnight: V(['#0D1117', '#161B22', '#E6EDF3', '#8B949E', '#58A6FF', '#1F6FEB', '#010409', '#0D1117', '#21262D', '#30363D', '#E6EDF3', '#8B949E']),
    forest:   V(['#F0F4EE', '#E3EBE0', '#1C2B1A', '#4A6741', '#6BAE4F', '#3D7A2E', '#1C2B1A', '#243522', '#C5D9BF', '#1C2B1A', '#E8F0E5', '#9AB892']),
    rose:     V(['#FFF5F7', '#FFE8ED', '#2D1A1E', '#7A4A53', '#E8547A', '#C0395A', '#2D1A1E', '#3D2228', '#F5C5CF', '#2D1A1E', '#FFE8ED', '#D4A0AA']),
    slate:    V(['#F8F9FA', '#E9ECEF', '#212529', '#6C757D', '#6C63FF', '#4B42D6', '#212529', '#343A40', '#DEE2E6', '#212529', '#F8F9FA', '#ADB5BD']),
    olive:    V(['#242518', '#221e16', '#ffd885', '#bf9c73', '#736b35', '#927116', '#1f1f04', '#30311c', '#473400', '#473d0b', '#806400', '#fed57c']),
    bloody:   V(['#220707', '#610000', '#8f0000', '#ff5757', '#ff2e2e', '#ff0000', '#570000', '#940000', '#970c0c', '#a80000', '#ff3d3d', '#ff0000'])
  };
  var EVENTS = ['halloween', 'newyear'];
  function isEv(v) { return EVENTS.indexOf(v) !== -1; }
  function inSeason(fm, fd, tm, td) {                      // сезон ивента, как в index.html (может переходить через Новый год)
    var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
    var a = m > fm || (m === fm && day >= fd), b = m < tm || (m === tm && day <= td);
    return fm <= tm ? (a && b) : (a || b);
  }
  var seasonEv = inSeason(10, 7, 11, 10) ? 'halloween' : (inSeason(12, 1, 1, 5) ? 'newyear' : null);
  var baseMode = get('isr-base-mode') || 'system';
  function baseId() {
    if (baseMode === 'light' || baseMode === 'dark') return baseMode;
    try { return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return 'light'; }
  }
  function evOf(v) { return v === '1' ? 'halloween' : (isEv(v) ? v : null); }

  var id = get('isr-theme-id') || seasonEv || baseId();
  var vars = null, ev = null;
  if (isEv(id)) ev = id;                                        // цвета и декор приходят из css/<id>.css
  else if (id === 'custom') { vars = getJSON('isr-custom-vars', null); ev = evOf(get('isr-custom-hw')); }
  else if (id.indexOf('saved:') === 0) {
    var name = id.slice(6), list = getJSON('isr-saved-themes', []), th = null;
    for (var i = 0; i < list.length; i++) if (list[i].name === name) th = list[i];
    if (th) { vars = th.vars; ev = (th.ev && isEv(th.ev)) ? th.ev : (th.hw ? 'halloween' : null); }
  } else if (BASE[id]) vars = BASE[id];
  else {                                                        // официальная тема из json/themesFILE: берём кэш, который кладёт index.html
    var c = getJSON('isr-extra-theme-cache', null);
    if (c && c.id === id && c.vars) { vars = c.vars; ev = evOf(c.ev || (c.hw ? '1' : null)); }
  }
  if (!vars && !ev) vars = BASE[baseId()];

  if (ev) {
    root.setAttribute('data-theme', ev);
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/' + ev + '.css';
    document.head.appendChild(l);
  }
  if (vars) {
    for (var k in vars) if (Object.prototype.hasOwnProperty.call(vars, k)) root.style.setProperty(k, vars[k]);
    if (vars['--yellow']) root.style.setProperty('--accent', vars['--yellow']);
    if (vars['--yellow-deep']) root.style.setProperty('--accent-deep', vars['--yellow-deep']);
  }
  var font = get('isr-font') || ((getJSON('isr-extra-theme-cache', null) || {}).id === id ? getJSON('isr-extra-theme-cache', {}).font : null); if (font) root.style.setProperty('--font-ui', font);
  var rad = parseInt(get('isr-radius'), 10); if (isFinite(rad) && rad >= 0 && rad <= 40) root.style.setProperty('--radius', rad + 'px');
  if (get('isr-stripe') === 'off') {
    var st = document.createElement('style'); st.textContent = '.stripe{display:none!important}'; document.head.appendChild(st);
  }
  document.addEventListener('DOMContentLoaded', function () {   // цвет адресной строки на телефоне = цвет шапки
    var m = document.querySelector('meta[name="theme-color"]'), s = getComputedStyle(root).getPropertyValue('--steel').trim();
    if (m && s) m.setAttribute('content', s);
  });
})();
