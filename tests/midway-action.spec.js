import {test,expect} from '@playwright/test';
let errors;
test.beforeEach(async({page})=>{errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/game.html');await page.waitForFunction(()=>window.ARCADE&&globalThis.MIDWAY_ACTION?.play);await page.evaluate(()=>ARCADE.Sound.on=false);});
test.afterEach(()=>expect(errors).toEqual([]));

test('Camper can air-cancel into a slide and buffer the next jump without advancing while paused',async({page})=>{
  const r=await page.evaluate(()=>{ARCADE.showScreen('camper');const g=ARCADE.CAMPER,s=g.state;g.start();g.leave();s.paused=false;s.jumpT=.3;g.slide();const cancelled=s.jumpT<0&&s.slideT===0;s.slideT=.65;g.jump();for(let i=0;i<5;i++)g.step(.04);const buffered=s.jumpT>=0;g.pause(true);const before=s.jumpT;g.step(.05);return{cancelled,buffered,frozen:s.jumpT===before};});
  expect(r).toEqual({cancelled:true,buffered:true,frozen:true});
});

test('Pinball nudges are capped, obey cooldown, avoid plunger balls and reset per ball',async({page})=>{
  const r=await page.evaluate(()=>{ARCADE.showScreen('pinball');const g=ARCADE.PINBALL,s=g.state;g.startGame(1);g.setActive(false);const plunger=MIDWAY_ACTION.play.nudge();g.debug.setBall(200,650,0,200);const first=MIDWAY_ACTION.play.nudge(),vy=s.balls[0].vy,second=MIDWAY_ACTION.play.nudge();const charges=s.nudges;g.step(.05);const cooldown=s.nudgeCooldown;for(let i=0;i<2;i++){s.nudgeCooldown=0;MIDWAY_ACTION.play.nudge();}s.nudgeCooldown=0;const exhausted=MIDWAY_ACTION.play.nudge();g.serve();return{plunger,first,vy,second,charges,cooldown,exhausted,reset:s.nudges};});
  expect(r).toMatchObject({plunger:false,first:true,vy:-50,second:false,charges:2,exhausted:false,reset:3});expect(r.cooldown).toBeCloseTo(.75);
});

test('Hockey keyboard control moves the striker and clears on pause; guests use normal pad packets',async({page})=>{
  await page.evaluate(()=>{ARCADE.showScreen('hockey');ARCADE.AIRHOCKEY.start();});
  await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>ARCADE.AIRHOCKEY.state.pads[0].x>260);await page.locator('#ahPauseBtn').click();
  expect(await page.evaluate(()=>MIDWAY_ACTION.play.vector('hockey'))).toEqual({x:0,y:0});await page.keyboard.up('ArrowRight');
  await page.evaluate(()=>{window.padPackets=[];ARCADE.NET.report=(g,d)=>{if(g==='hockey'&&d.k==='pad')padPackets.push(d);};ARCADE.AIRHOCKEY.netStart('join');});
  await page.keyboard.down('ArrowRight');await page.waitForFunction(()=>padPackets.length>0);await page.keyboard.up('ArrowRight');
  const packet=await page.evaluate(()=>padPackets[0]);expect(packet.x).toBeLessThan(235);expect(packet.y).toBeLessThan(440);expect(Number.isFinite(packet.x+packet.y)).toBe(true);
});

test('Crossfire held trigger uses normal ammo and cooldown, and releases on pause',async({page})=>{
  await page.evaluate(()=>{ARCADE.showScreen('shooter');const g=ARCADE.SHOOTER;g.start();g.pause(true);g.state.mode='playing';document.querySelector('#shPause').hidden=true;g.state.targets=[];g.state.spawnIn=999;});
  await page.keyboard.down('Space');
  const r=await page.evaluate(()=>{const g=ARCADE.SHOOTER;for(let i=0;i<12;i++)g.step(.05);const fired=g.state.shots,ammo=g.state.ammo;g.pause(true);g.state.mode='playing';for(let i=0;i<10;i++)g.step(.05);return{fired,ammo,after:g.state.shots};});
  await page.keyboard.up('Space');expect(r.fired).toBeGreaterThanOrEqual(4);expect(r.fired).toBeLessThanOrEqual(5);expect(r.ammo).toBe(6-r.fired);expect(r.after).toBe(r.fired);
});

test('Chicken focus slows targets but not the clock, exhausts and requires release to recharge',async({page})=>{
  await page.evaluate(()=>{ARCADE.showScreen('chicken');const g=ARCADE.CHICKEN;g.start();g.pause(true);g.state.mode='playing';document.querySelector('#khPause').hidden=true;g.state.spawnIn=999;g.state.targets=g.state.targets.slice(0,1);g.state.targets[0].life=100;});
  await page.keyboard.down('Shift');
  const r=await page.evaluate(()=>{const g=ARCADE.CHICKEN,t=g.state.targets[0],time=g.state.time,age=t.age;for(let i=0;i<20;i++)g.step(.05);const slow=t.age-age,elapsed=time-g.state.time;for(let i=0;i<80;i++)g.step(.05);return{slow,elapsed,charge:g.state.focusCharge,exhausted:g.state.focusExhausted};});
  expect(r.slow).toBeCloseTo(.45);expect(r.elapsed).toBeCloseTo(1);expect(r.charge).toBe(0);expect(r.exhausted).toBe(true);
  await page.keyboard.up('Shift');expect(await page.evaluate(()=>{const g=ARCADE.CHICKEN;g.step(.05);return g.state.focusCharge;})).toBeGreaterThan(0);
});

test('Claw correction is once per descent and never bypasses grip timing',async({page})=>{
  const r=await page.evaluate(()=>{ARCADE.showScreen('claw');const g=ARCADE.CLAW,s=g.state;g.start('dani-mo');g.pause(true);s.mode='playing';document.querySelector('#clPause').hidden=true;s.clock=0;s.x=s.prizes[0].x+26;g.act();const initial=s.alignment,x=s.x;g.act();const aligned=s.alignment,delta=x-s.x;g.act();const once=x-s.x===delta;for(let i=0;i<30&&s.phase!=='grip';i++)g.step(.05);s.needle=0;g.act();return{initial,aligned,delta,once,success:s.success,drops:s.drops};});
  expect(r.initial).toBeLessThan(.45);expect(r.aligned).toBeGreaterThan(.45);expect(r.delta).toBe(12);expect(r.once).toBe(true);expect(r.success).toBe(false);expect(r.drops).toBe(4);
});

test('Chicken allows a second thumb to shoot while the first holds Focus',async({page})=>{
  await page.setViewportSize({width:390,height:740});
  await page.evaluate(()=>{ARCADE.showScreen('chicken');ARCADE.CHICKEN.start();});
  const focus=page.locator('#khFocusBtn');
  await expect(focus).toBeEnabled();
  const r=await focus.boundingBox();
  await page.mouse.move(r.x+r.width/2,r.y+r.height/2);
  await page.mouse.down();
  try{
    await page.waitForFunction(()=>ARCADE.CHICKEN.state.focusActive);
    const fired=await page.evaluate(()=>{
      const cv=document.getElementById('khCanvas'),rect=cv.getBoundingClientRect(),s=ARCADE.CHICKEN.state,before=s.shots;
      cv.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',pointerId:7,isPrimary:false,clientX:rect.left+24,clientY:rect.top+20,bubbles:true}));
      return s.shots-before;
    });
    expect(fired).toBe(1);
  }finally{await page.mouse.up();}
});
