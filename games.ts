export type Game = { id:string; title:string; description:string; category:string; engine:string; controls:string; color:string; externalUrl?:string; cover?:string };
export const games:Game[]=[
 {id:"punch-a-pic",title:"Punch a Pic",description:"Give yourself a little break. Put a picture on a bouncy 3D target, pick a silly tool, and let the stress out.",category:"Casual",engine:"Three.js",controls:"Click or tap to hit. Right-click or use a second finger to kick. Choose a shape, material or tool in-game.",color:"#b8dbb3"},
 {id:"penguin-panic",title:"Penguin Panic!",description:"Guide your penguin across icy islands, dodge obstacles and tackle the campaign, daily challenges or endless expeditions.",category:"Arcade",engine:"RUN.world",controls:"Choose a game mode and open How to Play for controls.",color:"#6daed4",externalUrl:"https://run.world/wasdgame/penguin-panic?s=nQwfD5j&utm_medium=share&utm_campaign=nQwfD5j",cover:new URL('./penguin-panic.webp',import.meta.url).href}
];
