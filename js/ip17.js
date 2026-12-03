// iPhone 17 Pro mockup builder. Markup: <div class="ip17" data-ip17><div class="ip17-s">...screen...</div></div>
// Adds the aluminium frame (with 8.75 mm of depth for angled views), buttons, glass, Dynamic Island,
// status bar, home indicator and glass reflection around the screen.
const CELL = '<svg viewBox="0 0 19 12"><rect x="0" y="7.5" width="3.2" height="4.5" rx=".9"/><rect x="5.2" y="5" width="3.2" height="7" rx=".9"/><rect x="10.4" y="2.5" width="3.2" height="9.5" rx=".9"/><rect x="15.6" y="0" width="3.2" height="12" rx=".9"/></svg>';
const WIFI = '<svg viewBox="0 0 17 12"><path d="M8.5 2.3c2.5 0 4.8 1 6.5 2.6l1.2-1.2A10.9 10.9 0 0 0 8.5.6 10.9 10.9 0 0 0 .8 3.7L2 4.9a9.2 9.2 0 0 1 6.5-2.6zm0 3.4c1.5 0 2.9.6 3.9 1.5l1.2-1.2A7.3 7.3 0 0 0 8.5 4a7.3 7.3 0 0 0-5.1 2l1.2 1.2c1-.9 2.4-1.5 3.9-1.5zm0 3.4c-.6 0-1.2.2-1.6.6l1.6 1.7 1.6-1.7c-.4-.4-1-.6-1.6-.6z"/></svg>';
const BATT = '<svg viewBox="0 0 28 13"><rect x=".6" y=".6" width="23.6" height="11.8" rx="3.6" fill="none" stroke="currentColor" stroke-opacity=".4" stroke-width="1.1"/><rect x="2.3" y="2.3" width="20.2" height="8.4" rx="2.2"/><path d="M25.6 4.4v4.2c.9-.3 1.5-1.1 1.5-2.1s-.6-1.8-1.5-2.1z" fill-opacity=".45"/></svg>';
const LAYERS = 12;

export function ip17(el){
  if (el.dataset.built) return el; el.dataset.built = '1';
  const scr = el.querySelector(':scope > .ip17-s'); if (!scr) return el;
  const edge = Array.from({length: LAYERS}, (_, i) => `<i class="ip17-e" style="--z:${LAYERS - i}"></i>`).join('');
  el.insertAdjacentHTML('afterbegin', edge + '<i class="ip17-k a"></i><i class="ip17-k vu"></i><i class="ip17-k vd"></i><i class="ip17-k sd"></i><i class="ip17-k cc"></i><i class="ip17-f"></i><i class="ip17-g"></i>');
  el.insertAdjacentHTML('beforeend', '<i class="ip17-i"></i><i class="ip17-r"></i>');
  scr.insertAdjacentHTML('afterbegin', `<div class="ip17-sb"><span>${el.dataset.time || '9:41'}</span><span class="ic">${CELL}${WIFI}${BATT}</span></div>`);
  scr.insertAdjacentHTML('beforeend', '<i class="ip17-hm"></i>');
  return el;
}
export const buildAll = (root = document) => root.querySelectorAll('[data-ip17]').forEach(ip17);
buildAll();
