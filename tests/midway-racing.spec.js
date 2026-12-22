import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import vm from 'node:vm';

function rules() {
  const source = ['racing-rules', 'road-riot-rules']
    .map(file => fs.readFileSync(new URL('../games/'+file+'.js', import.meta.url),'utf8')).join('\n');
  return vm.runInNewContext(source+'\n;[RACING_RULES, ROAD_RIOT_RULES]');
}

test('Gate Rush detects the crossing once, banks charge and resets a missed chain',()=>{
  const [race] = rules();
  expect(race.create({online:true,gateRush:true}).rush).toBeUndefined();
  expect(race.create({gateRush:true,humanRacers:['big-foot','violent-j']}).rush).toBeUndefined();
  const s=race.create({gateRush:true,seed:72017}), p=s.racers[0], rush=s.rush;
  Object.assign(s,{phase:'racing',tick:360,countdown:0});
  expect(rush.gates).toHaveLength(18);
  function pass(match) {
    const g=rush.gates[rush.next];
    Object.assign(p,{x:match?g.x:g.x-.5,z:g.z-1,speed:210,boost:20});
    race.update(s,.12,[{}]);
  }
  pass(true); pass(true); pass(true);
  expect(rush).toMatchObject({cleared:3,next:3,chain:3,longest:3,points:450});
  expect(p.boost).toBeGreaterThanOrEqual(50);
  pass(false);
  expect(rush).toMatchObject({cleared:3,next:4,chain:0,longest:3,points:450});
  pass(true);
  expect(rush.points).toBe(550);
});

test('a fresh last-second block opens one faster, heavier counter, holding early does not',()=>{
  const [,riot] = rules();
  function duel(){
    const s=riot.create({seed:1});
    Object.assign(s,{phase:'racing',tick:612,countdown:0,time:2.1,objects:[]});
    for (const r of s.racers.slice(2)) r.finishTime=0;
    Object.assign(s.racers[0],{x:-.3,z:100,speed:140});
    Object.assign(s.racers[1],{x:.3,z:120,speed:140});
    return s;
  }
  const s=duel(),p=s.racers[0];
  riot.advance(s,.25,{});riot.advance(s,.17,{block:true});
  expect(p).toMatchObject({parries:1,health:100,hits:0});
  expect(p.counterTime).toBeGreaterThan(1);
  riot.advance(s,.14,{attackRight:true});
  expect(p).toMatchObject({counterTime:0,counters:1,combatHits:1});
  expect(s.events.find(e=>e.counter)).toMatchObject({damage:36});
  riot.advance(s,.25,{attackRight:true});
  expect(p.counters).toBe(1);
  const held=duel();
  riot.advance(held,.25,{block:true});riot.advance(held,.17,{block:true});
  expect(held.racers[0]).toMatchObject({parries:0,counterTime:0});
  expect(held.racers[0].health).toBeLessThan(100);
  const expired=duel();
  riot.advance(expired,.25,{});riot.advance(expired,.17,{block:true});
  for(let i=0;i<5;i++)riot.advance(expired,.25,{block:true});
  expect(expired.racers[0].counterTime).toBe(0);
});

test('Gate Rush runs, pauses, and keeps its best separate from the regular race',async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:375,height:667});
  await page.goto('/game.html');
  await page.locator('#cardRacing').click();
  await page.locator('#rcRushBtn').click();
  await page.locator('#rcStartBtn').click();
  await page.evaluate(()=>{for(let i=0;i<18;i++)ARCADE.RACING.debug.advance(.25,{});});
  await expect(page.locator('#rcGateHud')).toBeVisible();
  await page.locator('#rcPauseBtn').click();
  expect(await page.evaluate(()=>{
    const g=ARCADE.RACING, before=g.state.time;
    g.debug.advance(.25,{steer:1});
    return g.state.time===before;
  })).toBe(true);
  await page.locator('#rcResumeBtn').click();
  const end=await page.evaluate(()=>{
    const game=ARCADE.RACING;
    for(let i=0;i<800;i++){
      const s=game.state;
      if(s.phase==='finished')break;
      const gate=s.rush.gates[s.rush.next];
      const steer=Math.max(-1,Math.min(1,((gate?.x||0)-s.racers[0].x)*2));
      game.debug.advance(.25,{steer});
    }
    document.getElementById('rcSaveBtn').click();
    return game.state;
  });
  expect(end.rush.cleared).toBeGreaterThan(12);
  expect(end.rushBest).toBeGreaterThan(end.rush.points);
  expect(end.best).toBe(0);expect(end.wins).toBe(0);
  await expect(page.locator('#rcSaveBtn')).toBeHidden();
  await expect(page.locator('#lbModal')).toBeHidden();
  await expect(page.locator('#rcRaceRecap')).toContainText('GATES');
  await page.locator('#rcAgainBtn').click();
  expect(await page.evaluate(()=>ARCADE.RACING.state.rush.next)).toBe(0);
  expect(errors).toEqual([]);
});

for(const [module,card,combat] of [['RACING','cardRacing',false],['ROAD_RIOT','cardRoadRiot',true]]){
  test(module+' recognizes standard controllers, filters drift and pauses on disconnect',async({page})=>{
    await page.addInitScript(()=>{
      window.pad={mapping:'standard',id:'Test controller',index:0,connected:true,axes:[.05,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
      Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.pad]});
    });
    await page.goto('/game.html');
    await page.bringToFront();
    await page.locator('#'+card).click();
    await page.waitForFunction(key=>ARCADE[key].state.loaded,module);
    const prefix=combat?'rr':'rc';
    await expect(page.locator('#'+prefix+'PadGuide')).toBeVisible();
    const original=await page.evaluate(key=>ARCADE[key].state.chosen,module);
    const button=(index,down)=>page.evaluate(([i,value])=>{pad.buttons[i].pressed=value;},[index,down]);
    await button(15,true);
    await page.waitForFunction(([key,id])=>ARCADE[key].state.chosen!==id,[module,original]);
    await button(15,false);await button(0,true);
    await page.waitForFunction(key=>ARCADE[key].state.started,module);
    await button(0,false);
    // Observe a neutral frame before fast-forwarding the three-second countdown.
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await page.evaluate(key=>{for(let i=0;i<14;i++)ARCADE[key].debug.advance(.25,{});},module);
    await page.waitForFunction(key=>ARCADE[key].debug.controls().steer===0,module);
    await page.evaluate(()=>{pad.axes[0]=.59;pad.buttons[6].pressed=true;pad.buttons[5].pressed=true;});
    await page.waitForFunction(key=>ARCADE[key].debug.controls().brake,module);
    const controls=await page.evaluate(key=>ARCADE[key].debug.controls(),module);
    expect(controls.steer).toBeCloseTo(.5);
    if(combat)expect(controls.attackRight).toBe(true);
    await page.evaluate(()=>{pad.connected=false;});
    await page.waitForFunction(key=>ARCADE[key].state.paused,module);
    expect(await page.evaluate(key=>ARCADE[key].debug.controls(),module)).toMatchObject({steer:0,brake:false});
  });
}

test('all six riders can thread every Gate Rush opening with digital steering',()=>{
  const [race]=rules();
  for(const rider of race.roster){
    const s=race.create({gateRush:true,seed:72017,playerRacer:rider.id}),p=s.racers[0];
    // Change inputs only four times a second. Steer toward the next mark
    // and release slightly early to account for the rider's momentum.
    for(let i=0;i<800 && p.finishTime===null;i++){
      const gate=s.rush.gates[s.rush.next];
      const error=(gate?.x||0)-p.x-.11*p.steer;
      const steer=Math.abs(error)>.1875?Math.sign(error):0;
      const boost=p.boost>=60 && !p.boostTime && !p.boostHeld && p.speed>138;
      race.update(s,.25,[{steer,boost}]);
    }
    expect(p.finishTime,rider.name).not.toBeNull();
    expect(p.dnf,rider.name).toBe(false);
    expect(s.rush,rider.name).toMatchObject({cleared:18,longest:18,points:4900});
  }
});
