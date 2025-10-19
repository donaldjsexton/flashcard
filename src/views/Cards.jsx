import { useEffect, useState } from 'react';
import { get, subscribe, setFilters, setPage, fetchCards, createCard, updateCard, deleteCard } from '../../store';

export default function Cards(){
  const [, setTick] = useState(0);
  useEffect(()=>subscribe(()=>setTick(x=>x+1)),[]);
  const s = get();
  const { page, q, tag, dueOnly } = s;
  useEffect(()=>{ fetchCards().catch(console.error); },[page, q, tag, dueOnly]);
  const pages = Math.max(1, Math.ceil(s.total / s.size));

  return (
    <div>
      <Toolbar />
      <Editor />
      <table style={{width:'100%', borderCollapse:'collapse', marginTop:12}}>
        <thead><tr><th align="left">Front</th><th>Tags</th><th>Box</th><th>Due</th><th></th></tr></thead>
        <tbody>
          {s.items.map(c=>(
            <tr key={c.id}>
              <td>{c.front}</td>
              <td>{(c.tags||[]).join(', ')}</td>
              <td align="center">{c.box}</td>
              <td align="center">{c.dueISO}</td>
              <td align="right">
                <button onClick={()=>updateCard(c.id, { dueISO: new Date().toISOString().slice(0,10) }, c.version)}>Due Now</button>{' '}
                <button onClick={()=>deleteCard(c.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{marginTop:12, display:'flex', gap:8, alignItems:'center'}}>
        <button disabled={s.page<=1} onClick={()=>setPage(s.page-1)}>Prev</button>
        <span>Page {s.page} / {pages}</span>
        <button disabled={s.page>=pages} onClick={()=>setPage(s.page+1)}>Next</button>
      </div>
    </div>
  );
}

function Toolbar(){
  const s = get();
  const [q,setQ]=useState(s.q);
  const [tag,setTag]=useState(s.tag);
  const [due,setDue]=useState(s.dueOnly);

  useEffect(()=>{ const t=setTimeout(()=>setFilters({q}),300); return ()=>clearTimeout(t); },[q]);
  return (
    <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search front/back…" />
      <input value={tag} onChange={e=>{setTag(e.target.value); setFilters({tag:e.target.value});}} placeholder="Filter tag…" />
      <label><input type="checkbox" checked={due} onChange={e=>{setDue(e.target.checked); setFilters({dueOnly:e.target.checked});}}/> Due only</label>
    </div>
  );
}

function Editor(){
  const [front,setFront]=useState('');
  const [back,setBack]=useState('');
  const [tags,setTags]=useState('');
  async function submit(e){
    e.preventDefault();
    if(!front.trim() || !back.trim()) return;
    await createCard({ front:front.trim(), back:back.trim(), tags: tags.split(',').map(x=>x.trim()).filter(Boolean) });
    setFront(''); setBack(''); setTags('');
  }
  return (
    <form onSubmit={submit} style={{display:'flex',gap:8,flexWrap:'wrap',marginTop:8}}>
      <input value={front} onChange={e=>setFront(e.target.value)} placeholder="Front" style={{minWidth:240}}/>
      <input value={back} onChange={e=>setBack(e.target.value)} placeholder="Back" style={{minWidth:240}}/>
      <input value={tags} onChange={e=>setTags(e.target.value)} placeholder="tags,comma,separated"/>
      <button>Add</button>
    </form>
  );
}
