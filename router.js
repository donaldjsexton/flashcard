const ROUTES = new Set(['#/study', '#/cards']);
export function currentRoute(){ const h=location.hash||'#/study'; return ROUTES.has(h)?h:'#/study'; }
const subs = new Set();
export function initRouter(){ addEventListener('hashchange', ()=>subs.forEach(f=>f(currentRoute()))); }
export function onRoute(cb){ subs.add(cb); return ()=>subs.delete(cb); }