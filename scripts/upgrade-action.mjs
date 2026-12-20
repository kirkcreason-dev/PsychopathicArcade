#!/usr/bin/env node
/* Deterministic, scoped patches for the six legacy inline canvas games.
   The companion JS and CSS are embedded separately by the main build.
   Pass --check to verify, or a path to upgrade a temporary HTML fixture. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const check=process.argv.includes('--check');
const target=path.resolve(process.argv.find((arg,i)=>i>1&&!arg.startsWith('--'))||path.join(root,'public/game.html'));
let html=await fs.readFile(target,'utf8');
const originals=html;
function modulePatch(name,upgrade){
  const marker='/* MIDWAY ACTION '+name+' V1 */';
  const pattern=new RegExp('const '+name+' = \\(\\(\\)=>\\{');
  const start=html.search(pattern);
  if(start<0)throw new Error('Missing legacy module '+name);
  const end=html.indexOf('\n})();',start)+6;
  if(end<start)throw new Error('Missing module end '+name);
  const source=html.slice(start,end);
  if(source.includes(marker))return;
  if(check)throw new Error(name+' midway action patches have not been applied');
  let updated=upgrade(source);
  updated=updated.replace(/(const \w+ = \(\(\)=>\{)/,'$1\n  '+marker);
  html=html.slice(0,start)+updated+html.slice(end);
}
function once(source,needle,value){
  if(!source.includes(needle)||source.indexOf(needle)!==source.lastIndexOf(needle))throw new Error('Patch anchor missing or ambiguous: '+needle.slice(0,100));
  return source.replace(needle,value);
}
function span(source,from,to,replace){
  const a=source.indexOf(from),b=source.indexOf(to,a+from.length);
  if(a<0||b<0)throw new Error('Patch region missing: '+from);
  return source.slice(0,a)+replace(source.slice(a,b))+source.slice(b);
}
modulePatch('PINBALL',source=>span(source,'    // background\n','    // drain + apron',old=>
  '    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.pinball(ctx,FW,FH);\n    else {\n'+old+'    }\n'));
modulePatch('AIRHOCKEY',source=>{
  source=once(source,"    if(ready(tbl)) g.drawImage(tbl, 0, 0, W, H);","    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.hockey(g,W,H,RINK,GOAL_W);\n    else if(ready(tbl)) g.drawImage(tbl, 0, 0, W, H);");
  return once(source,'  function drawHud(V){','  function drawHud(V){\n    if(globalThis.MIDWAY_ACTION){ MIDWAY_ACTION.hockeyHud(g,W,S); return; }');
});
modulePatch('CAMPER',source=>{
  source=once(source,'  function drawGroundBase(){','  function drawGroundBase(){\n    if(globalThis.MIDWAY_ACTION){ MIDWAY_ACTION.camperRoad(g,W,H,HORIZON); return; }');
  source=span(source,'    // --- top bar ---','    // --- faygo meter',old=>
    '    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.camperHud(g,W,S);\n    else {\n'+old+'    }\n');
  // The original dark 8px meter label was unreadable on compact phone canvases.
  return once(source,"g.font = '600 8px '+FONT; g.fillStyle = '#63636f';","g.font = '600 9px '+FONT; g.fillStyle = '#c2b4cf';");
});
modulePatch('SHOOTER',source=>{
  source=once(source,'    ctx.drawImage(scenery,0,0);','    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.gallery(ctx,W,H); else ctx.drawImage(scenery,0,0);');
  // Clamp against the measured text width, not a fixed arbitrary margin.
  source=once(source,"ctx.strokeText(p.text,p.x,p.y-44);ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y-44);",
    "const half=Math.min(W/2-8,ctx.measureText(p.text).width/2+5),x=clamp(p.x,half+5,W-half-5);ctx.strokeText(p.text,x,p.y-44);ctx.fillStyle=p.color;ctx.fillText(p.text,x,p.y-44);");
  return once(source,"    if(S.aim.visible && S.mode==='playing'){","    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.shotFeedback(ctx,S,W,H);\n    if(S.aim.visible && S.mode==='playing'){");
});
modulePatch('CHICKEN',source=>{
  source=once(source,'    if(!ctx || !active)return;ctx.drawImage(scenery,0,0);',
    '    if(!ctx || !active)return;ctx.drawImage(scenery,0,0);\n    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.chickenLights(ctx,W,H);');
  source=once(source,'const x=clamp(p.x,85,W-85);','const half=Math.min(W/2-8,ctx.measureText(p.text).width/2+5),x=clamp(p.x,half+5,W-half-5);');
  return once(source,"    if(S.aim.visible && S.mode==='playing'){","    if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.shotFeedback(ctx,S,W,H);\n    if(S.aim.visible && S.mode==='playing'){");
});
modulePatch('CLAW',source=>{
  source=once(source,"    if(!active||!ctx)return;ctx.drawImage(scenery,0,0);ctx.textAlign='center';",
    "    if(!active||!ctx)return;if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.claw(ctx,W,H);else ctx.drawImage(scenery,0,0);ctx.textAlign='center';");
  return once(source,"    if(S.phase==='aim'&&S.mode==='playing'){",
    "    if(S.phase==='aim'&&S.mode==='playing'){\n      if(globalThis.MIDWAY_ACTION) MIDWAY_ACTION.clawAim(ctx,x,p,S.alignment>=.45);");
});
if(html!==originals)await fs.writeFile(target,html);
console.log(check?'Six midway action patches verified.':html===originals?'Midway action patches already current.':'Updated six legacy action games in '+target);
