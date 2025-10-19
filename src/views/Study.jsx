import { useEffect, useMemo, useState } from 'react';
import { get, subscribe, setFilters, fetchCards, reviewCard } from '../../store';

export default function Study(){
    const [, setTick] = useState(0);
    useEffect(() =>subscribe(() => setTick(x=>x+1)), []);
    useEffect(() => { setFilters({ dueOnly:true }); },[]);
  const s = get();
  const { page, q, tag, dueOnly } = s;
  useEffect(()=> { fetchCards().catch(console.error); },[page, q, tag, dueOnly]);

  const items = s.items;
    const [showBack, setShowBack] = useState(false);
    const current = useMemo(()=>items[0] || null, [items]);

    if(!current) return <p>No due cards. Add more or come back later.</p>;

    async function grade(g){
        await reviewCard(current.id, g);
        setShowBack(false);
    }

  return (
    <div style={{maxWidth:720}}>
      <div style={{border:'1px solid #ddd', borderRadius:8, padding:16}}>
        <div><small>Box {current.box} · Due {current.dueISO}</small></div>
        <h2 style={{marginTop:8}}>{showBack ? current.back : current.front}</h2>
        <div style={{marginTop:12, display:'flex', gap:8}}>
          {!showBack ? (
            <button onClick={()=>setShowBack(true)}>Show Answer</button>
          ) : (
            <>
              <button onClick={()=>grade('again')}>Again</button>
              <button onClick={()=>grade('good')}>Good</button>
              <button onClick={()=>grade('easy')}>Easy</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}