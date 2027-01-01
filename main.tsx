import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {games,type Game} from './games';
import './style.css';

type DemoManifest={ready:string[];covers:string[]};
const base=new URL('./',document.baseURI);
const gamePath=(g:Game)=>new URL('games/'+g.id+'/',base).href;
const detailPath=(g:Game)=>'#/play/'+g.id;
const launchPath=(g:Game)=>detailPath(g)+'/run';
const coverPath=(g:Game)=>new URL('covers/'+g.id+'.webp',base).href;
const penguinCover=new URL('./penguin-panic.webp',import.meta.url).href;
const NOTICE='Personal, non-commercial technical previews for portfolio review. No official commercial release, purchases or app downloads are offered here.';
function Notice(){return <aside className="demo-notice" aria-label="Demo information"><span className="notice-badge">DEMO ONLY</span><div><p>{NOTICE}</p><p lang="vi">Bản mẫu cá nhân phục vụ giới thiệu dự án và đánh giá kỹ thuật, không phải phát hành game thương mại.</p></div></aside>}
function Artwork({game,manifest,variant='spotlight'}:{game:Game,manifest:DemoManifest,variant?:'thumb'|'spotlight'|'detail'}){
  const image=manifest.covers.includes(game.id)?coverPath(game):game.id==='penguin-panic'?penguinCover:undefined;
  return <div className={'artwork art-'+game.id+' art-'+variant} style={{'--game-color':game.color} as React.CSSProperties}>
    {image?<img src={image} alt={variant==='thumb'?'':game.title+' game preview'} loading={variant==='thumb'?'lazy':'eager'} onError={e=>{e.currentTarget.hidden=true}}/>:<div className="art-placeholder"><strong>{game.title}</strong><span>{game.engine}</span></div>}
  </div>
}
function GameLibrary({visible,active,manifest,onSelect}:{visible:Game[],active:Game,manifest:DemoManifest,onSelect:(id:string)=>void}){
  const ready=manifest.ready.includes(active.id);
  const landscape=active.id==='last-doodle';
  function handleKey(e:React.KeyboardEvent<HTMLButtonElement>,index:number){
    let next:number;
    if(e.key==='ArrowDown'||e.key==='ArrowRight')next=(index+1)%visible.length;
    else if(e.key==='ArrowUp'||e.key==='ArrowLeft')next=(index-1+visible.length)%visible.length;
    else if(e.key==='Home')next=0;
    else if(e.key==='End')next=visible.length-1;
    else return;
    e.preventDefault();onSelect(visible[next].id);
    document.getElementById('library-tab-'+visible[next].id)?.focus();
  }
  return <div className="game-library">
    <div className="library-index" role="group" aria-label="Game demos">
      {visible.map((game,i)=><div className={'library-row '+(game.id===active.id?'active':'')} key={game.id}>
        <button type="button" id={'library-tab-'+game.id} aria-pressed={game.id===active.id} aria-controls="library-preview" className="library-tab" onClick={()=>onSelect(game.id)} onKeyDown={e=>handleKey(e,i)}>
          <Artwork game={game} manifest={manifest} variant="thumb"/>
          <span className="library-tab-copy"><strong>{game.title}</strong><small>{game.category} · {game.engine.split(' · ')[0]}</small></span>
        </button>
        {manifest.ready.includes(game.id)?<a className="quick-play" href={launchPath(game)} aria-label={'Play '+game.title} onClick={()=>onSelect(game.id)}><span aria-hidden="true">▶</span><span>Play</span></a>:<a className="quick-play" href={detailPath(game)} aria-label={'Details: '+game.title} onClick={()=>onSelect(game.id)}>Info</a>}
      </div>)}
    </div>
    <article id="library-preview" aria-labelledby={'library-title'} className={'library-stage '+(landscape?'wide-stage':'portrait-stage')}>
      <a className="library-screen" key={active.id} href={ready?launchPath(active):detailPath(active)} aria-label={(ready?'Play now: ':'View project: ')+active.title}><Artwork game={active} manifest={manifest} variant="spotlight"/><span className="screen-action"><span aria-hidden="true">▶</span> {ready?'Play now':'View project'} <span aria-hidden="true">↗</span></span></a>
      <div className="library-caption">
        <div className="library-caption-main">
          <p className="library-engine">{active.engine}</p>
          <h2 id="library-title">{active.title}</h2><p className="library-description">{active.description}</p>
          <div className="library-highlights">{active.highlights.map(item=><span key={item}>{item}</span>)}</div>
        </div>
        <div className="library-actions"><a className="button preview-action" href={ready?launchPath(active):detailPath(active)}><span aria-hidden="true" className="play-symbol">▶</span>{ready?'Play now':'View project'}<span aria-hidden="true">↗</span></a>{ready&&<a className="library-details" href={detailPath(active)}>Details ↗</a>}</div>
      </div>
    </article>
  </div>
}
function App(){
  const [hash,setHash]=useState(location.hash);
  const [category,setCategory]=useState('All');
  const [activeId,setActiveId]=useState('last-doodle');
  const [manifest,setManifest]=useState<DemoManifest>({ready:[],covers:[]});
  const [manifestStatus,setManifestStatus]=useState<'loading'|'ready'|'error'>('loading');
  const [reload,setReload]=useState(0);
  const returnToIndex=useRef(false);
  const previewRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{const update=()=>{setHash(location.hash);setReload(0);window.scrollTo({top:0,behavior:'instant'})};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
  useEffect(()=>{let live=true;fetch(new URL('demo-manifest.json',base),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('manifest unavailable');return r.json()}).then(m=>{if(!Array.isArray(m.ready)||!Array.isArray(m.covers))throw Error('invalid manifest');if(live){setManifest(m);setManifestStatus('ready')}}).catch(()=>{if(live)setManifestStatus('error')});return()=>{live=false}},[]);
  const current=games.filter(g=>g.featured);
  const archive=games.filter(g=>!g.featured);
  const visible=current.filter(g=>category==='All'||g.category===category);
  const active=visible.find(g=>g.id===activeId)??visible[0];
  const selected=games.find(g=>hash===detailPath(g)||hash===launchPath(g));
  const started=selected?hash===launchPath(selected):false;
  const ready=selected?manifest.ready.includes(selected.id):false;

  useEffect(()=>{if(!selected&&returnToIndex.current){returnToIndex.current=false;document.getElementById('projects')?.scrollIntoView({behavior:'instant',block:'start'})}},[hash,selected]);
  const backToGames=(e?:React.MouseEvent)=>{e?.preventDefault();if(selected?.featured){setActiveId(selected.id);if(category!=='All'&&category!==selected.category)setCategory('All')}returnToIndex.current=true;location.replace('#/')};
  const jump=()=>{if(selected)backToGames();else document.getElementById('projects')?.scrollIntoView({behavior:'smooth'})};
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await previewRef.current?.requestFullscreen()}catch{/* Embedded preview is still available. */}}
  return <>
    <header className="header"><div className="wrap nav">
      <a href="#/" className="brand" aria-label="HQDev homepage"><div><strong>hqdev<span className="name-period">.</span></strong><small>Personal game experiments</small></div></a>
      <nav aria-label="Main navigation"><button onClick={jump}>Demos</button><a href="https://hongquan-dev.online/">Developer profile <span aria-hidden="true">↗</span></a><a className="nav-contact" href="/support/">Contact <span aria-hidden="true">↗</span></a></nav>
    </div></header>
    <main className="wrap">
    {selected?(started?<div className="player-view">
      <div className="player-heading"><a className="back" href="#/" onClick={backToGames}>← Back to games</a><h1>{selected.title}</h1><a className="text-link" href={detailPath(selected)}>Game details ↗</a></div>
      <Notice/>
      {ready?<section className="preview-shell playing" ref={previewRef} aria-label="Technical demo">
        <div className="preview-toolbar"><span><span className="live-dot"/> Technical preview</span><div><button onClick={()=>setReload(n=>n+1)}>Restart</button><button onClick={fullscreen}>Fullscreen</button><button onClick={()=>backToGames()}>Close demo</button></div></div>
        <iframe key={selected.id+'-'+reload} title={selected.title+' technical demo'} src={gamePath(selected)} allow="fullscreen; autoplay; gamepad" allowFullScreen/>
      </section>:<div className="player-placeholder" role="status">{manifestStatus==='loading'?<><h2>Loading demo…</h2><p>Checking the current browser preview.</p></>:<><h2>Demo unavailable</h2><p>This project does not have a playable browser preview at the moment.</p><a className="button" href={detailPath(selected)}>View project details</a></>}</div>}
      <div className="player-controls"><p>{selected.controls}</p>{selected.id==='last-doodle'&&<p>Landscape orientation is recommended.</p>}</div>
    </div>:<div className="detail">
      <a className="back" href="#/" onClick={backToGames}>← Back to games</a>
      <div className="detail-header">
        <div><div className="eyebrow"><span>{selected.category}</span><span className="eyebrow-divider"/> {selected.showcase?'Project overview':selected.externalUrl?'External project':ready?'Playable demo':manifestStatus==='loading'?'Checking preview':'Preview unavailable'}</div><h1>{selected.title}</h1><p>{selected.description}</p></div>
        <aside><span>Technology</span><strong>{selected.engine}</strong></aside>
      </div>
      <Notice/>
      <section className="preview-shell" aria-label="Technical demo">
        <div className="preview-landing"><Artwork game={selected} manifest={manifest} variant="detail"/><div className="preview-text"><span className="eyebrow">{selected.externalUrl?'EXTERNAL PROJECT':ready?'BROWSER PREVIEW':'PROJECT OVERVIEW'}</span><h2>{selected.externalUrl?'Explore the project':ready?'Experience the gameplay':'About this project'}</h2><p>{selected.externalUrl?'This project is hosted by a third-party platform. Its availability and usage policies apply.':ready?'Try the technical demo directly in your browser. No download or sign-in required. Mobile-specific features may be absent.':selected.showcase?'No browser build is available for this desktop project.':manifestStatus==='loading'?'Checking the available browser preview.':'A browser preview is not currently available.'}</p>{selected.externalUrl?<a className="button primary" href={selected.externalUrl} target="_blank" rel="noopener noreferrer">Open project <span>↗</span></a>:ready?<a className="button primary" href={launchPath(selected)}>Play now <span>▶</span></a>:null}</div></div>
      </section>
      <div className="detail-info"><section><h2>Technical highlights</h2><ul>{selected.highlights.map(h=><li key={h}>{h}</li>)}</ul></section><section><h2>Controls &amp; evaluation</h2><p>{selected.controls}</p>{selected.id==='last-doodle'&&<p>Landscape orientation is recommended.</p>}{selected.id==='dont-crack-me'&&<a href="/dont-crack-me/">Android project information ↗</a>}</section></div>
    </div>):<>
      <section className="hero">
        <div><h1>Game playground<span className="name-period">.</span></h1><p>Personal games built in my spare time — exploring mechanics, art, and technology.</p></div>
        <a className="text-link hero-profile" href="https://hongquan-dev.online/">View developer portfolio <span aria-hidden="true">↗</span></a>
      </section>
      <Notice/>
      <section className="selected-work" id="projects" aria-label="Game library">
        <div className="library-heading"><h2>Play the prototypes<span className="name-period">.</span></h2><div className="filters" aria-label="Filter games">{['All','Action','Puzzle','Arcade','Simulation'].map(c=><button key={c} className={category===c?'active':''} onClick={()=>{setCategory(c);if(!current.some(g=>g.id===activeId&&(c==='All'||g.category===c)))setActiveId(current.find(g=>c==='All'||g.category===c)!.id)}} aria-pressed={category===c}>{c}</button>)}</div></div>
        <GameLibrary visible={visible} active={active} manifest={manifest} onSelect={setActiveId}/>
      </section>
      <section className="archive"><div className="section-heading"><div><h2>Earlier experiments<span className="name-period">.</span></h2><p>Smaller prototypes and past projects.</p></div></div>
        <div className="archive-list">{archive.map(game=><a className="archive-row" key={game.id} href={manifest.ready.includes(game.id)?launchPath(game):detailPath(game)}><div className="archive-name"><span className="archive-dot" style={{'--archive-color':game.color} as React.CSSProperties}/><div><strong>{game.title}</strong><span>{game.engine}</span></div></div><span className="archive-category">{game.category}</span><span className="archive-status">{game.externalUrl?'External project':game.showcase?'Project overview':manifest.ready.includes(game.id)?'Play demo':'Preview unavailable'}</span><span className="archive-arrow" aria-hidden="true">↗</span></a>)}</div>
      </section>
    </>}
    </main>
    <footer className="footer"><div className="wrap footer-inner"><div><strong className="footer-mark">hqdev<span className="name-period">.</span></strong><span>Personal portfolio · Technical previews only</span></div><div><a href="https://hongquan-dev.online/">Developer profile</a><a href="/privacy/dont-crack-me/">Privacy</a><a href="/support/">Contact</a></div></div></footer>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>);
