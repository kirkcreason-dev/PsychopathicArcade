/* Six classic cabinets. Pure canvas decoration: no game timers, score changes,
   input interception or website messages. Static layers are cached once. */
globalThis.MIDWAY_ACTION = (() => {
  const ink='#0a0812', ivory='#f5ecd9', lime='#c5f767', pink='#f36bad', amber='#ffcb72';
  const cache=new Map();
  const font='Impact,"Arial Black",sans-serif';
  function box(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
  function line(c,x1,y1,x2,y2,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
  function circle(c,x,y,r,fill,stroke){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}}
  function label(c,text,x,y,size=12,color=ivory){c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y);}
  function glow(c,x,y,r,color){const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#00000000');c.fillStyle=a;c.fillRect(x-r,y-r,r*2,r*2);}
  function gradient(c,w,h,top,bottom){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,w,h);}
  function cached(key,w,h,paint){
    if(!cache.has(key)){const cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'));cache.set(key,cv);}
    return cache.get(key);
  }
  function studs(c,w,h,color){for(let x=15;x<w;x+=30){circle(c,x,12,2,color);circle(c,x,h-12,2,color);}}
  function diamond(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.65,y);c.lineTo(x,y+r);c.lineTo(x-r*.65,y);c.closePath();c.fill();}
  function gallery(c,w=480,h=500){
    c.save();c.drawImage(cached('gallery',w,h,g=>{
      gradient(g,w,h,'#191025','#080b16');glow(g,240,230,260,'#38234366');
      // Velvet proscenium and brass supports frame the original nine hit zones.
      for(let x=0;x<w;x+=32){const a=g.createLinearGradient(x,0,x+32,0);a.addColorStop(0,'#311529');a.addColorStop(.5,'#652544');a.addColorStop(1,'#211023');g.fillStyle=a;g.fillRect(x,0,32,48);}
      box(g,7,7,w-14,35,7,'#100d19','#8d6744');studs(g,w,49,amber);
      label(g,'THE MIDWAY  /  PRECISION GALLERY',240,25,14,ivory);
      for(let row=0;row<3;row++){
        const y=139+row*130;
        for(let col=0;col<3;col++){
          const x=86+col*154;box(g,x-57,y-54,114,108,48,'#100d1b','#3c2a44');
          circle(g,x,y,46,'#050610','#766146');circle(g,x,y,41,null,'#252639');
          line(g,x-26,y+34,x+26,y+34,'#3a2944');
          label(g,String(row*3+col+1).padStart(2,'0'),x,y+53,10,'#ae929f');
        }
        const a=g.createLinearGradient(0,y+59,0,y+70);a.addColorStop(0,'#92664e');a.addColorStop(.2,'#3e2637');a.addColorStop(1,'#151120');g.fillStyle=a;g.fillRect(12,y+59,w-24,10);
        line(g,12,y+59,w-12,y+59,'#bd8b61');
      }
      for(const x of [6,w-8]){g.fillStyle='#483044';g.fillRect(x,48,2,402);for(let y=65;y<445;y+=27)circle(g,x+1,y,2,'#cc9a69');}
      box(g,14,460,w-28,30,5,'#100e1a','#3b2a44');label(g,'JOKERS PAY. BOMBS BITE.',240,477,12,'#c3b0be');
    }),0,0);c.restore();
  }
  function pinball(c,w,h){
    c.save();c.drawImage(cached('pinball',w,h,g=>{
      gradient(g,w,h,'#171324','#090b12');glow(g,243,290,320,'#55274355');
      box(g,15,14,457,h-24,38,null,'#6a4a48');box(g,22,21,443,h-39,34,null,'#2b243c');
      // Subtle printed geometry sits below every mechanical target and ball.
      for(const side of [-1,1])for(let i=0;i<5;i++){
        g.strokeStyle=i%2?'#322641':'#453345';g.lineWidth=1;
        g.beginPath();g.moveTo(243+side*(44+i*23),180);g.lineTo(243+side*(90+i*19),515);g.lineTo(243+side*(30+i*19),710);g.stroke();
      }
      circle(g,243,265,153,null,'#514048');circle(g,243,265,144,null,'#2c243b');
      for(let i=0;i<24;i++){const a=i*Math.PI/12;diamond(g,243+Math.cos(a)*148,265+Math.sin(a)*148,3,i%3?'#635043':'#a87c50');}
      for(const x of [30,455])for(let y=70;y<700;y+=37)circle(g,x,y,2,y%2?pink:amber);
      // Etched jester diamond, not an imported or cropped sprite.
      diamond(g,243,596,58,'#251b32');diamond(g,243,596,43,'#100d1c');
      label(g,'DARK CARNIVAL',243,650,20,'#a18b9b');label(g,'AFTER HOURS  •  ALL BALLS LIVE',243,675,10,'#6b617a');
      line(g,476,60,476,825,'#4e4161',2);line(g,508,60,508,825,'#4e4161',2);
      for(let y=80;y<760;y+=28)line(g,488,y,498,y,'#524757',2);
      gradientStrip(g,0,780,w,h-780);
    }),0,0);c.restore();
  }
  function gradientStrip(c,x,y,w,h){const a=c.createLinearGradient(0,y,0,y+h);a.addColorStop(0,'#1e1427');a.addColorStop(1,'#0a0811');c.fillStyle=a;c.fillRect(x,y,w,h);}
  function hockey(c,w,h,rink,goal){
    c.save();c.drawImage(cached('hockey',w,h,g=>{
      gradient(g,w,h,'#130e20','#080f17');
      box(g,19,54,w-38,h-105,34,'#1e192c','#7c5270');
      box(g,rink.l,rink.t,rink.r-rink.l,rink.b-rink.t,19,'#101421','#50435d');
      const face=g.createLinearGradient(0,rink.t,0,rink.b);face.addColorStop(0,'#27172c');face.addColorStop(.5,'#101822');face.addColorStop(1,'#19282a');g.fillStyle=face;g.fillRect(rink.l+3,rink.t+20,rink.r-rink.l-6,rink.b-rink.t-40);
      // Air holes remain quiet enough that puck and paddle edges read instantly.
      for(let x=rink.l+14;x<rink.r-9;x+=18)for(let y=rink.t+18;y<rink.b-10;y+=18)circle(g,x,y,.65,'#68708344');
      g.lineWidth=2;circle(g,w/2,h/2,69,null,'#71617e');circle(g,w/2,h/2,63,null,'#3a344d');
      line(g,rink.l,h/2,rink.r,h/2,'#71617e',2);diamond(g,w/2,h/2,31,'#2d2b40');label(g,'JCW',w/2,h/2,17,'#93829f');
      for(const [y,accent,direction] of [[rink.t,pink,1],[rink.b,lime,-1]]){
        const cy=y+direction*54;
        g.beginPath();g.ellipse(w/2,y,108,125,0,direction>0?0:Math.PI,direction>0?Math.PI:Math.PI*2);g.strokeStyle=accent+'66';g.lineWidth=2;g.stroke();
        box(g,w/2-goal/2,y-6,goal,12,4,'#060910',accent);line(g,w/2-goal/2+5,y,w/2+goal/2-5,y,accent,3);
        label(g,direction>0?'RIVAL END':'YOUR END',w/2,cy,11,accent+'aa');
      }
      for(const [x,color] of [[25,pink],[w-25,lime]]){line(g,x,105,x,h-105,color+'77',3);for(let y=110;y<h-105;y+=29)circle(g,x,y,2,ivory);}
    }),0,0);c.restore();
  }
  function hockeyHud(c,w,s){
    c.save();box(c,26,7,w-52,46,8,'#0a0b13','#554154');
    label(c,'YOU',79,20,10,lime);label(c,String(s.score[0]).padStart(2,'0'),79,38,23,ivory);
    label(c,'RIVAL',w-79,20,10,pink);label(c,String(s.score[1]).padStart(2,'0'),w-79,38,23,ivory);
    label(c,'FIRST TO 7',w/2,20,10,'#ad9eb7');
    label(c,Math.floor(s.elapsed/60)+':'+String(Math.floor(s.elapsed%60)).padStart(2,'0'),w/2,37,18,amber);c.restore();
  }
  function camperRoad(c,w,h,horizon){
    const hy=h*horizon;c.save();
    const grass=c.createLinearGradient(0,hy,0,h);grass.addColorStop(0,'#1d2530');grass.addColorStop(1,'#0c121a');c.fillStyle=grass;c.fillRect(0,hy-12,w,h-hy+12);
    const road=c.createLinearGradient(0,hy,0,h);road.addColorStop(0,'#242337');road.addColorStop(1,'#554354');
    c.beginPath();c.moveTo(w/2-16,hy);c.lineTo(w/2+16,hy);c.lineTo(w+34,h);c.lineTo(-34,h);c.closePath();c.fillStyle=road;c.fill();
    for(const side of [-1,1])line(c,w/2+side*16,hy,w/2+side*(w/2+34),h,side<0?'#8d647a':'#77885a',3);
    c.restore();
  }
  function camperHud(c,w,s){
    c.save();box(c,9,9,w-18,69,10,'#0b0c16ed','#67516b');
    const col=[76,224,371];
    ['SCORE','DISTANCE','BEST RUN'].forEach((name,i)=>label(c,name,col[i],22,10,'#c6b8ca'));
    [Math.round(s.score).toLocaleString(),Math.round(s.dist).toLocaleString()+'M',s.best.toLocaleString()].forEach((value,i)=>label(c,value,col[i],43,i===0?24:19,i===1?lime:ivory));
    line(c,148,20,148,51,'#3b3147');line(c,298,20,298,51,'#3b3147');
    label(c,'HEALTH',42,65,9,'#b5a4bd');
    for(let i=0;i<Math.max(3,Math.min(5,s.hearts));i++){
      const x=80+i*16,y=64;c.fillStyle=i<s.hearts?pink:'#3d3047';c.beginPath();c.moveTo(x,y+5);c.bezierCurveTo(x-13,y-3,x-4,y-10,x,y-4);c.bezierCurveTo(x+4,y-10,x+13,y-3,x,y+5);c.fill();
    }
    label(c,'JUMP LOW  /  SLIDE HIGH',338,65,9,'#b5a4bd');c.restore();
  }
  function chickenLights(c,w,h){
    c.save();c.drawImage(cached('chicken-lights',w,h,g=>{
      // Stage lights remain behind the original moving bird silhouettes.
      g.fillStyle='#d299ff06';g.beginPath();g.moveTo(18,52);g.lineTo(235,447);g.lineTo(51,447);g.closePath();g.fill();
      g.fillStyle='#c6ff6307';g.beginPath();g.moveTo(w-18,52);g.lineTo(w-235,447);g.lineTo(w-51,447);g.closePath();g.fill();
      for(const x of [13,w-13]){line(g,x,55,x,450,'#ce7aa055',2);for(let y=70;y<450;y+=38){circle(g,x,y,3,'#16101e');circle(g,x,y,1.5,y%3?pink:lime);}}
      for(let x=25;x<w;x+=48){diamond(g,x,445,4,'#807047');line(g,x-14,453,x+14,453,'#49354e');}
      line(g,10,459,w-10,459,'#8b5d78');
    }),0,0);c.restore();
  }
  function claw(c,w=480,h=490){
    c.save();c.drawImage(cached('claw',w,h,g=>{
      gradient(g,w,h,'#24172e','#0b111c');glow(g,275,195,230,'#75506133');
      for(const side of [-1,1]){g.save();g.translate(side<0?0:w,0);g.scale(side<0?1:-1,1);g.fillStyle='#492239';g.beginPath();g.moveTo(0,0);g.lineTo(57,0);g.quadraticCurveTo(56,125,0,181);g.closePath();g.fill();line(g,15,0,9,120,'#80526a');g.restore();}
      studs(g,w,h,amber);box(g,28,48,424,10,4,'#8d829c','#ded2e0');line(g,35,61,445,61,'#050710',3);
      // Ringside diorama, raised prize bed and a separate delivery chute.
      g.fillStyle='#2b263b';g.beginPath();g.moveTo(113,329);g.lineTo(443,315);g.lineTo(479,420);g.lineTo(98,420);g.closePath();g.fill();
      for(const x of [119,438]){box(g,x,207,7,124,2,'#8c6a83');circle(g,x+3,207,5,'#bd9aaf');}
      for(let i=0;i<3;i++)line(g,124,238+i*25,441,228+i*25,['#b5678a','#e5c6ca','#8da77c'][i]+'66',3);
      for(let x=123;x<470;x+=26)line(g,x,340,x+8,410,'#5b4058');
      box(g,20,343,83,112,9,'#2e2136','#be8a98');box(g,29,354,65,72,5,'#040711','#65516c');
      label(g,'RINGSIDE',279,279,34,'#af819926');label(g,'RELICS',279,309,20,'#af81992b');
      for(const x of [7,w-7]){line(g,x,35,x,448,'#8c638c',2);for(let y=45;y<445;y+=29)circle(g,x,y,2,y%2?pink:amber);}
      gradientStrip(g,0,455,w,35);line(g,0,455,w,455,'#9b7082');label(g,'REAL AIM. GOOD TIMING. YOUR PRIZE.',w/2,478,11,'#c1afc7');
    }),0,0);c.restore();
  }
  function clawAim(c,x,prize,aligned){
    if(!prize)return;c.save();const color=aligned?lime:amber;
    c.fillStyle=color+'0a';c.beginPath();c.moveTo(x-9,134);c.lineTo(prize.x-34,395);c.lineTo(prize.x+34,395);c.lineTo(x+9,134);c.closePath();c.fill();
    for(const side of [-1,1]){line(c,prize.x+side*34,369,prize.x+side*34,397,color,2);line(c,prize.x+side*34,397,prize.x+side*25,397,color,2);}
    c.restore();
  }
  function shotFeedback(c,s,w,h){
    // Magazine state stays in the existing status rail; no playfield overlays.
    if(s.reload<=0&&s.frenzy<=0)return;c.save();
    const color=s.frenzy>0?lime:amber,portion=s.frenzy>0?s.frenzy/6:1-s.reload/.85;
    c.fillStyle='#080910';c.fillRect(14,h-3,w-28,3);c.fillStyle=color;c.fillRect(14,h-3,(w-28)*Math.max(0,Math.min(1,portion)),3);c.restore();
  }
  return {gallery,pinball,hockey,hockeyHud,camperRoad,camperHud,chickenLights,claw,clawAim,shotFeedback,cacheSize:()=>cache.size};
})();

/* Intentional player tools, sampled by the games' existing simulation clocks. */
MIDWAY_ACTION.play = (()=>{
  const inputs=new Map(),keys=new Set(),screens={hockey:'ahScreen',shooter:'shScreen',chicken:'khScreen',pinball:'pinballScreen',claw:'clScreen',camper:'gcScreen'};
  const $=id=>document.getElementById(id);
  const game=key=>window.ARCADE?.[{hockey:'AIRHOCKEY',shooter:'SHOOTER',chicken:'CHICKEN',pinball:'PINBALL',claw:'CLAW',camper:'CAMPER'}[key]];
  const overlays=[$('lbModal'),$('netModal')].filter(Boolean);
  function blocked(){return document.hidden||overlays.some(el=>!el.hidden);}
  function selected(key){return $(screens[key])&&!$(screens[key]).hidden&&!blocked();}
  function set(key,action,value){inputs.set(key+':'+action,!!value);}
  function clear(key){for(const k of inputs.keys())if(!key||k.startsWith(key+':'))inputs.delete(k);if(!key||key==='hockey')keys.clear();}
  function held(key,action){if(!selected(key)){clear(key);return false;}return inputs.get(key+':'+action)===true;}
  function vector(key){if(!selected(key)){clear(key);return{x:0,y:0};}const x=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')),y=Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW')),m=Math.hypot(x,y)||1;return{x:x/m,y:y/m};}
  function update(key,s){
    const b=$(key==='pinball'?'pbNudgeBtn':key==='chicken'?'khFocusBtn':'');if(!b)return;
    const value=key==='pinball'?'NUDGE · '+(s.nudges??3):'FOCUS '+(s.focusCharge??3).toFixed(1)+'s';
    if(b.textContent!==value)b.textContent=value;
    const disabled=key==='pinball'?s.state!=='playing'||(s.nudges??0)<=0||(s.nudgeCooldown||0)>0:s.mode!=='playing';
    if(b.disabled!==disabled)b.disabled=disabled;
    b.classList.toggle('ma-engaged',key==='chicken'&&!!s.focusActive);
  }
  function nudge(){
    const s=game('pinball')?.state;if(!selected('pinball')||s?.state!=='playing'||(s.nudges??0)<=0||(s.nudgeCooldown||0)>0)return false;
    const balls=s.balls.filter(b=>!b.ride&&b.x<470);if(!balls.length)return false;
    s.nudges--;s.nudgeCooldown=.8;
    for(const b of balls){b.vy=Math.max(-900,b.vy-250);b.vx+=Math.sign(243-b.x)*95;}
    window.ARCADE.Sound.play('flip',.5);update('pinball',s);return true;
  }
  function correct(s){
    if(!selected('claw')||s.mode!=='playing'||s.phase!=='down'||!s.target||s.correctionUsed)return false;
    s.correctionUsed=true;const delta=s.target.x-s.x;s.x+=Math.sign(delta)*Math.min(12,Math.abs(delta));
    s.alignment=Math.max(0,Math.min(1,1-Math.abs(s.x-s.target.x)/36));s.gripWidth=s.target.item.window*(.8+.2*s.alignment);
    $('clStatus').textContent='Alignment corrected · get ready to GRAB on green';window.ARCADE.Sound.play('flip',.5);return true;
  }
  function button(id,text,parent){if($(id))return $(id);const b=document.createElement('button');b.id=id;b.className='ma-tool';b.textContent=text;parent?.append(b);return b;}
  const pb=button('pbNudgeBtn','NUDGE · 3',$('pbMid')?.querySelector('.ctl-row')||$('pinballScreen')?.querySelector('.ctl-row'));pb.title='Nudge the table toward safety. Three nudges per ball; N key.';pb.onclick=nudge;
  // Keep the new mechanic adjacent to the flippers in both existing layouts.
  $('pbFlipRBtn')?.after(pb);
  const focus=button('khFocusBtn','FOCUS 3.0s',$('khReloadBtn')?.parentElement);focus.title='Hold to slow birds. The round clock keeps running. Shift key.';
  focus.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||game('chicken')?.state.mode!=='playing')return;e.preventDefault();try{focus.setPointerCapture(e.pointerId);set('chicken','focus',true);}catch{set('chicken','focus',false);}});
  const releaseFocus=()=>set('chicken','focus',false);for(const name of ['pointerup','pointercancel','lostpointercapture'])focus.addEventListener(name,releaseFocus);
  focus.addEventListener('keydown',e=>{if(['Space','Enter'].includes(e.code)&&!focus.disabled){e.preventDefault();set('chicken','focus',true);}});focus.addEventListener('keyup',releaseFocus);focus.addEventListener('blur',releaseFocus);
  const cv=$('shCanvas');
  cv?.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||game('shooter')?.state.mode!=='playing')return;try{cv.setPointerCapture(e.pointerId);set('shooter','fire',true);}catch{set('shooter','fire',false);}});
  cv?.addEventListener('pointermove',e=>{if(!held('shooter','fire'))return;const r=cv.getBoundingClientRect(),s=game('shooter').state;s.aim.x=(e.clientX-r.left)*480/r.width;s.aim.y=(e.clientY-r.top)*500/r.height;});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])cv?.addEventListener(name,()=>set('shooter','fire',false));
  document.addEventListener('keydown',e=>{
    if(e.target.closest?.('input,textarea,select,[contenteditable="true"]')||blocked())return;
    if(selected('hockey')&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD'].includes(e.code)){if(game('hockey').state.state==='run'&&!game('hockey').state.paused){keys.add(e.code);e.preventDefault();}}
    if(selected('pinball')&&e.code==='KeyN'&&!e.repeat){e.preventDefault();nudge();}
    if(selected('chicken')&&['ShiftLeft','ShiftRight'].includes(e.code)&&game('chicken').state.mode==='playing'){set('chicken','focus',true);e.preventDefault();}
    if(selected('shooter')&&e.code==='Space'&&e.target===cv&&game('shooter').state.mode==='playing')set('shooter','fire',true);
  },true);
  document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')set('shooter','fire',false);if(['ShiftLeft','ShiftRight'].includes(e.code))releaseFocus();});
  window.addEventListener('blur',()=>clear());document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
  const observer=new MutationObserver(records=>{for(const r of records){for(const [key,id] of Object.entries(screens))if(r.target.id===id)clear(key);if(['lbModal','netModal','ahOver'].includes(r.target.id))clear();}});
  for(const id of [...Object.values(screens),'lbModal','netModal','ahOver'])if($(id))observer.observe($(id),{attributes:true,attributeFilter:['hidden']});
  const help=[['gcScreen .gc-legend','Tap SLIDE in midair to drop into a slide. You can queue a jump just before landing.'],['pinballScreen #pbSideR','Tap NUDGE or press N to knock a loose ball toward the center. You get three nudges per ball.'],['ahScreen .ah-legend','Use the arrow keys or WASD to move your striker, or drag it on the table.'],['shInstructions','Hold the trigger and sweep across the targets to keep firing. Watch your ammo.'],['khInstructions','Hold Shift or FOCUS to slow the birds for up to three seconds. Release to recharge. The clock keeps ticking.'],['clHow','Tap CORRECT once as the claw drops to pull it closer to the prize. Time your grip when the meter turns green.']];
  for(const [selector,text]of help){const el=document.querySelector('#'+selector);if(el){const p=document.createElement('p');p.className='ma-gameplay-tip';p.textContent=text;el.append(p);}}
  return{held,vector,clear,update,nudge,correct};
})();
