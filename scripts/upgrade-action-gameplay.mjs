/* Opt-in gameplay tools. Base scoring and the existing online routes stay intact. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const check=process.argv.includes('--check');
const target=path.resolve(process.argv.find((v,i)=>i>1&&!v.startsWith('--'))||path.join(root,'public/game.html'));
let html=await fs.readFile(target,'utf8');const before=html;
function once(s,a,b){if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Missing/ambiguous gameplay anchor: '+a);return s.replace(a,b);}
function patch(name,fn){const a=html.indexOf('const '+name+' = (()=>{'),b=html.indexOf('\n})();',a)+6,marker='/* MIDWAY GAMEPLAY '+name+' V1 */';if(a<0||b<a)throw Error('Missing '+name);let s=html.slice(a,b);if(s.includes(marker))return;if(check)throw Error('Missing gameplay patch '+name);s=fn(s).replace('const '+name+' = (()=>{','const '+name+' = (()=>{\n  '+marker);html=html.slice(0,a)+s+html.slice(b);}
patch('CAMPER',s=>{
  s=once(s,"    if(S.jumpT>=0 || S.slideT>=0){ S.bufferedAction = {kind, life:.16}; return; }", "    if(kind==='slide' && S.jumpT>=.18){ S.jumpT=-1; S.slideT=0; S.wasAir=false; S.bufferedAction=null; Sound.play('flip',.7); return; }\n    if(S.jumpT>=0 || S.slideT>=0){ S.bufferedAction = {kind, life:.24}; return; }");return s;
});
patch('PINBALL',s=>{
  s=once(s,'  function serve(){',"  function serve(){\n    S.nudges=3; S.nudgeCooldown=0; globalThis.MIDWAY_ACTION?.play?.update('pinball',S);");
  s=once(s,"    if(S.state!=='playing' && S.state!=='bonus') return;","    if(S.state!=='playing' && S.state!=='bonus') return;\n    S.nudgeCooldown=Math.max(0,(S.nudgeCooldown||0)-dt); globalThis.MIDWAY_ACTION?.play?.update('pinball',S);");return s;
});
patch('AIRHOCKEY',s=>{
  s=once(s,"    $('#ahPauseBtn').onclick = ()=>{", "    $('#ahPauseBtn').onclick = ()=>{ globalThis.MIDWAY_ACTION?.play?.clear('hockey');");
  s=once(s,'  function reset(){',"  function reset(){\n    globalThis.MIDWAY_ACTION?.play?.clear('hockey');");
  const needle='      step(dt); draw();';
  return once(s,needle,`      if(S.state==='run' && !S.paused && globalThis.MIDWAY_ACTION?.play){
        const v=MIDWAY_ACTION.play.vector('hockey');
        if(v.x || v.y){
          const p=S.online&&S.netRole==='join' ? {x:W-(joinView?.b?.[0]??S.pads[1].x),y:H-(joinView?.b?.[1]??S.pads[1].y)} : S.pads[0];
          const r=cv.getBoundingClientRect(),speed=440*dt;
          cv.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:r.left+(p.x+v.x*speed)/W*r.width,clientY:r.top+(p.y+v.y*speed)/H*r.height}));
        }
      }
      step(dt); draw();`);
});
patch('SHOOTER',s=>{
  s=once(s,'    if(S.time<=0) finish(); hud();',"    if(S.time<=0) finish();\n    else if(globalThis.MIDWAY_ACTION?.play?.held('shooter','fire')) shoot(S.aim.x,S.aim.y);\n    hud();");
  s=once(s,"  function stop(){ cancelAnimationFrame(raf); raf=0; last=0; held.clear(); }","  function stop(){ cancelAnimationFrame(raf); raf=0; last=0; held.clear(); globalThis.MIDWAY_ACTION?.play?.clear('shooter'); }");return s;
});
patch('CHICKEN',s=>{
  s=once(s,"canvas.addEventListener('pointerdown',e=>{if(e.button!==0 || !e.isPrimary)return;e.preventDefault();canvas.focus({preventScroll:true});const p=pointer(e);S.aim.visible=e.pointerType!=='touch';shoot(p.x,p.y);});",`canvas.addEventListener('pointerdown',e=>{
      // A thumb holding Focus owns the primary touch. Let the other thumb shoot.
      const aiming=e.pointerType==='touch' && globalThis.MIDWAY_ACTION?.play?.held('chicken','focus');
      if(e.button!==0 || (!e.isPrimary && !aiming))return;
      e.preventDefault();
      if(e.isPrimary)canvas.focus({preventScroll:true});
      const p=pointer(e);S.aim.visible=e.pointerType!=='touch';shoot(p.x,p.y);
    });`);
  s=once(s,'    for(const t of S.targets) t.age+=dt;',"    const focusHeld=globalThis.MIDWAY_ACTION?.play?.held('chicken','focus');\n    if(!focusHeld)S.focusExhausted=false;\n    const focusing=focusHeld && !S.focusExhausted && S.focusCharge>0;\n    S.focusActive=!!focusing;\n    S.focusCharge=Math.max(0,Math.min(3,(S.focusCharge??3)+(focusing?-dt:focusHeld?0:dt*.35)));\n    if(S.focusCharge===0)S.focusExhausted=true;\n    for(const t of S.targets) t.age+=dt*(focusing ? .45 : 1);\n    globalThis.MIDWAY_ACTION?.play?.update('chicken',S);");
  s=once(s,'    spawn(); spawn(); announce(',"    S.focusCharge=3;S.focusActive=false;S.focusExhausted=false;\n    spawn(); spawn(); announce(");
  s=once(s,"  function stop(){ cancelAnimationFrame(raf); raf=0; last=0; held.clear(); }","  function stop(){ cancelAnimationFrame(raf); raf=0; last=0; held.clear(); globalThis.MIDWAY_ACTION?.play?.clear('chicken'); S.focusActive=false; }");return s;
});
patch('CLAW',s=>{
  s=once(s,"      S.x=clawX();S.homeX=S.x;", "      S.correctionUsed=false;\n      S.x=clawX();S.homeX=S.x;");
  s=once(s,"    } else if(S.phase==='grip')lockGrip(false);","    } else if(S.phase==='down'){globalThis.MIDWAY_ACTION?.play?.correct(S);hud();draw();}\n    else if(S.phase==='grip')lockGrip(false);");
  s=once(s,"$('#clActionBtn').disabled=!(aiming||gripping||reward);","$('#clActionBtn').disabled=!(aiming||gripping||reward||(S.mode==='playing'&&S.phase==='down'&&S.target&&!S.correctionUsed));");
  s=once(s,"text('clActionBtn',gripping?'GRAB!'", "text('clActionBtn',S.mode==='playing'&&S.phase==='down'&&S.target&&!S.correctionUsed?'CORRECT':gripping?'GRAB!'");
  return s;
});
if(html!==before)await fs.writeFile(target,html);
console.log(check?'Six gameplay upgrades verified.':html===before?'Gameplay upgrades already current.':'Upgraded six action games: '+target);
