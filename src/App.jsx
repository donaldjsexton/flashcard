import { useEffect, useState } from 'react';
import { initRouter, onRoute, currentRoute } from '../router';
import Study from './views/Study';
import Cards from './views/Cards';

export default function App(){
    const [,force] = useState(0);
    useEffect(()=>{ initRouter(); const off=onRoute(()=>force(x=>x+1)); return off; }, []);
    const route = currentRoute();
    return (
        <>
        {route==='#/study' ? <Study/> : <Cards/>}
        </>
    );
}


