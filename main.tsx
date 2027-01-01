import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {games,type Game} from './games';
import './style.css';

type DemoManifest={ready:string[];covers:string[]};
const base=new URL('./',document.baseURI);
const gamePath=(g:Game)=>new URL('games/'+g.id+'/',base).href;
const coverPath=(g:Game)=>new URL('covers/'+g.id+'.webp',base).href;
const penguinCover=new URL('./penguin-panic.webp',import.meta.url).href;
const NOTICE='Personal, non-commercial technical previews for portfolio review. No official commercial release, purchases or app downloads are offered here.';
function Notice(){return <aside className="demo-notice" aria-label="Demo information"><span className="notice-badge">DEMO ONLY</span><div><p>{NOTICE}</p><p lang="vi">Bản mẫu cá nhân phục vụ giới thiệu dự án và đánh giá kỹ thuật, không phải phát hành game thương mại.</p></div></aside>}
function Artwork({game,manifest,variant='card'}:{game:Game,manifest:DemoManifest,variant?:'card'|'hero'|'detail'}){
  const image=manifest.covers.includes(game.id)?coverPath(game):game.id==='penguin-panic'?penguinCover:undefined;
  return <div className={'artwork art-'+game.id+' art-'+variant} style={{'--game-color':game.color,'--cover-image':image?'url("'+image+'")':undefined} as React.CSSProperties}>
    {image?<img src={image} alt={game.title+' game preview'} loading={variant==='hero'?'eager':'lazy'} onError={e=>{e.currentTarget.hidden=true}}/>:<div className="art-placeholder"><strong>{game.title}</strong><span>{game.engine}</span></div>}
  </div>
}
function GameCard({game,manifest}:{game:Game,manifest:DemoManifest}){
  const playable=manifest.ready.includes(game.id);
  return <a className="project-card" href={'#/play/'+game.id} aria-label={'View '+game.title}>
    <Artwork game={game} manifest={manifest}/>
    <div className="project-content">
      <div className="project-kicker"><span>{game.category}</span><span>{game.engine}</span></div>
      <h3>{game.title}</h3><p>{game.description}</p>
      <div className="project-bottom"><div className="highlights">{game.highlights.slice(0,2).map(item=><span key={item}>{item}</span>)}</div><span className="card-link" aria-label={playable?'Open demo':'View project'}>↗</span></div>
    </div>
  </a>
}
function App(){
  const [hash,setHash]=useState(location.hash);
  const [category,setCategory]=useState('All');
  const [manifest,setManifest]=useState<DemoManifest>({ready:[],covers:[]});
  const [started,setStarted]=useState(false);const [reload,setReload]=useState(0);
  const previewRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{const update=()=>{setHash(location.hash);setStarted(false);setReload(0);window.scrollTo(0,0)};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
  useEffect(()=>{let live=true;fetch(new URL('demo-manifest.json',base),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('manifest unavailable');return r.json()}).then(m=>{if(live&&Array.isArray(m.ready)&&Array.isArray(m.covers))setManifest(m)}).catch(()=>{});return()=>{live=false}},[]);
  const current=games.filter(g=>g.featured);
  const archive=games.filter(g=>!g.featured);
  const visible=useMemo(()=>current.filter(g=>category==='All'||g.category===category),[category]);
  const selected=games.find(g=>hash==='#/play/'+g.id);
  const ready=selected?manifest.ready.includes(selected.id):false;
  const featured=current.find(g=>g.id==='last-doodle')!;
  const jump=()=>{if(selected){location.hash='#/';requestAnimationFrame(()=>setTimeout(()=>document.getElementById('projects')?.scrollIntoView({behavior:'smooth'}),100))}else document.getElementById('projects')?.scrollIntoView({behavior:'smooth'})};
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await previewRef.current?.requestFullscreen()}catch{/* Embedded preview is still available. */}}
  return <>
    <header className="header"><div className="wrap nav">
      <a href="#/" className="brand" aria-label="HQDev homepage"><span className="monogram">HQ</span><div><strong>HQDev</strong><small>Game development portfolio</small></div></a>
      <nav aria-label="Main navigation"><button onClick={jump}>Projects</button><a href="https://hongquan-dev.online/">Developer profile</a><a className="nav-contact" href="/support/">Contact <span aria-hidden="true">↗</span></a></nav>
    </div></header>
    <main className="wrap">
    {selected?<div className="detail">
      <a className="back" href="#/">← All projects</a>
      <div className="detail-header">
        <div><div className="eyebrow"><span>{selected.category}</span><span className="eyebrow-divider"/> {selected.showcase?'Project overview':selected.externalUrl?'External project':ready?'Playable demo':'Preview unavailable'}</div><h1>{selected.title}</h1><p>{selected.description}</p></div>
        <aside><span>Technology</span><strong>{selected.engine}</strong></aside>
      </div>
      <Notice/>
      <section className={'preview-shell '+(started?'playing':'')} ref={previewRef} aria-label="Technical demo">
       {started&&ready?<><div className="preview-toolbar"><span><span className="live-dot"/> Technical preview</span><div><button onClick={()=>setReload(n=>n+1)}>Restart</button><button onClick={fullscreen}>Fullscreen</button><button onClick={()=>setStarted(false)}>Close demo</button></div></div><iframe key={reload} title={selected.title+' technical demo'} src={gamePath(selected)} allow="fullscreen; autoplay; gamepad" allowFullScreen/></>:<div className="preview-landing"><Artwork game={selected} manifest={manifest} variant="detail"/><div className="preview-text"><span className="eyebrow">{selected.externalUrl?'EXTERNAL PROJECT':ready?'BROWSER PREVIEW':'PROJECT OVERVIEW'}</span><h2>{selected.externalUrl?'Explore the project':ready?'Experience the gameplay':'About this project'}</h2><p>{selected.externalUrl?'This project is hosted by a third-party platform. Its availability and usage policies apply.':ready?'Try the technical demo directly in your browser. No download or sign-in required. Mobile-specific features may be absent.':selected.showcase?'No browser build is available for this desktop project.':'A browser preview is not currently available.'}</p>{selected.externalUrl?<a className="button primary" href={selected.externalUrl} target="_blank" rel="noopener noreferrer">Open project <span>↗</span></a>:ready?<button className="button primary" onClick={()=>setStarted(true)}>Start demo <span>▶</span></button>:null}</div></div>}
      </section>
      <div className="detail-info"><section><h2>Technical highlights</h2><ul>{selected.highlights.map(h=><li key={h}>{h}</li>)}</ul></section><section><h2>Controls &amp; evaluation</h2><p>{selected.controls}</p>{selected.id==='last-doodle'&&<p>Landscape orientation is recommended.</p>}{selected.id==='dont-crack-me'&&<a href="/dont-crack-me/">Android project information ↗</a>}</section></div>
    </div>:<>
      <section className="hero">
        <div className="hero-content">
          <div className="eyebrow hero-eyebrow"><span className="personal-dot"/> HỒNG QUÂN · INDEPENDENT DEVELOPER</div>
          <h1>Game<br/>lab<span className="name-period">.</span></h1>
          <p>Six original playable projects. From gesture recognition and physics puzzles to real-time 3D and simulation.</p>
          <div className="hero-actions"><button className="button primary" onClick={jump}>Explore projects <span>↓</span></button><a className="button secondary" href="https://hongquan-dev.online/">Developer profile <span>↗</span></a></div>
          <div className="hero-tech"><span>Phaser</span><span>PixiJS</span><span>Three.js</span><span>TypeScript</span><span>C#</span></div>
        </div>
        <a className="hero-project" href="#/play/last-doodle" aria-label="View featured Last Doodle project">
          <Artwork game={featured} manifest={manifest} variant="hero"/>
          <div className="hero-project-footer"><div><span className="eyebrow featured-label">IN THE SPOTLIGHT</span><strong>Last Doodle</strong><span className="featured-description">Gesture-based action roguelite</span></div><span className="hero-arrow" aria-hidden="true">↗</span></div>
        </a>
      </section>
      <Notice/>
      <section className="selected-work" id="projects">
        <div className="section-heading"><div><h2>Play the prototypes<span className="name-period">.</span></h2><p>Technical demos, built for browser review.</p></div><div className="filters" aria-label="Filter selected games">{['All','Action','Puzzle','Arcade','Simulation'].map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)} aria-pressed={category===c}>{c}</button>)}</div></div>
        <div className="project-grid">{visible.map(game=><GameCard key={game.id} game={game} manifest={manifest}/>)}</div>
      </section>
      <section className="archive"><div className="section-heading"><div><h2>Earlier experiments</h2><p>Smaller prototypes and past projects.</p></div></div>
        <div className="archive-list">{archive.map(game=><a className="archive-row" key={game.id} href={'#/play/'+game.id}><div className="archive-name"><span className="archive-dot" style={{'--archive-color':game.color} as React.CSSProperties}/><div><strong>{game.title}</strong><span>{game.engine}</span></div></div><span className="archive-category">{game.category}</span><span className="archive-status">{game.externalUrl?'External project':game.showcase?'Project overview':manifest.ready.includes(game.id)?'Playable demo':'Preview unavailable'}</span><span className="archive-arrow" aria-hidden="true">↗</span></a>)}</div>
      </section>
    </>}
    </main>
    <footer className="footer"><div className="wrap footer-inner"><div><strong>HQDev</strong><span>Personal portfolio · Technical previews only</span></div><div><a href="https://hongquan-dev.online/">Developer profile</a><a href="/privacy/dont-crack-me/">Privacy</a><a href="/support/">Contact</a></div></div></footer>
  </>
}
createRoot(document.getElementById('root')!).render(<App/>);
