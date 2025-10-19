const listeners = new Set();
const s = { items:[], total:0, page:1, size:10, q:'', tag:'', dueOnly:false };
function emit(){ listeners.forEach(f=>f(s)); }
export function subscribe(fn){ listeners.add(fn); return ()=>listeners.delete(fn); }
export function get(){ return s; }
export function setFilters(p){ Object.assign(s,p,{page:1}); emit(); }
export function setPage(p){ s.page=p; emit(); }

let etag = null;

export async function fetchCards(){
    const params = new URLSearchParams({
        page:String(s.page), size:String(s.size),
        q:s.q, tag:s.tag, due: s.dueOnly ? '1':''});
        const headers = {};
        if(etag) headers['If-None-Match'] = etag;
    const r = await fetch(`/api/cards.php?${params.toString()}`, { headers, credentials:'same-origin' });
        if (r.status===304) return;
        if (!r.ok) {
            // attempt to read response text for debugging
            const txt = await r.text().catch(()=>'<unreadable response>');
            throw new Error(`fetch failed: ${r.status} ${r.statusText} - ${txt.slice(0,200)}`);
        }
        etag = r.headers.get('ETag') || null;
        const contentType = r.headers.get('Content-Type') || '';
        if (!contentType.includes('application/json')){
            const txt = await r.text().catch(()=>'<unreadable response>');
            throw new Error(`expected JSON but got ${contentType || 'no content-type'}: ${txt.slice(0,200)}`);
        }
        let data;
        try {
            data = await r.json();
        } catch (err){
            const txt = await r.text().catch(()=>'<unreadable response>');
            throw new Error(`invalid JSON response: ${err.message} - ${txt.slice(0,200)}`);
        }
        s.items = data.items; s.total = data.total;
        emit();
    }

export async function createCard(payload){
    const r = await fetch('/api/cards.php', {
        method:'POST',
        headers:{'Content-Type':'application/json',"X-CSRF-Token":window.__CSRF__},
        body:JSON.stringify(payload),
        credentials:'same-origin'});
        if (!r.ok) {
            const ct = r.headers.get('Content-Type') || '';
            let txt = '';
            if (ct.includes('application/json')){
                const j = await r.json().catch(()=>null);
                txt = j ? JSON.stringify(j) : await r.text().catch(()=>'<unreadable>');
            } else {
                txt = await r.text().catch(()=>'<unreadable>');
            }
            if (r.status===403 && txt.includes('CSRF')) throw new Error('CSRF token mismatch — please reload the page');
            throw new Error('create failed: '+(txt.slice?txt.slice(0,300):String(txt)));
        }
        await fetchCards();
}

export async function updateCard(id, partial, version){
    const r = await fetch(`/api/cards.php?id=${encodeURIComponent(id)}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json','X-CSRF-Token':window.__CSRF__,'If-Match':String(version??'')},
        body:JSON.stringify(partial),
        credentials:'same-origin'});
    if (r.status===412){ await fetchCards(); return null; }
    if (!r.ok) {
        const ct = r.headers.get('Content-Type') || '';
        const txt = ct.includes('application/json') ? JSON.stringify(await r.json().catch(()=>null)) : await r.text().catch(()=>'<unreadable>');
        throw new Error('patch failed: '+(txt?.slice?txt.slice(0,300):String(txt)));
    }
    await fetchCards();
} 

export async function deleteCard(id){
    const r = await fetch(`/api/cards.php?id=${encodeURIComponent(id)}`, {
        method:'DELETE', headers:{'X-CSRF-Token':window.__CSRF__}, credentials:'same-origin'});
    if(!r.ok){
        const ct = r.headers.get('Content-Type') || '';
        const txt = ct.includes('application/json') ? JSON.stringify(await r.json().catch(()=>null)) : await r.text().catch(()=>'<unreadable>');
        throw new Error('delete failed: '+(txt?.slice?txt.slice(0,300):String(txt)));
    }
    await fetchCards();
}

export async function reviewCard(id, grade){
    const r =await fetch('/api/review.php',{
        method:'POST',
        headers:{'Content-Type':'application/json','X-CSRF-Token':window.__CSRF__},
        body:JSON.stringify({id, grade}),
        credentials:'same-origin'});
    if(!r.ok) throw new Error('review failed');
    await fetchCards();
    }
