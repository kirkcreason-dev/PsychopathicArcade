import {test, expect} from '@playwright/test';

const tab=id=>'#midFilters [data-filter="'+id+'"]';
const visible='.mid-cabinet:visible';
let errors;
test.beforeEach(async({page})=>{
  errors=[];
  page.on('pageerror',error=>errors.push(error.message));
});
test.afterEach(()=>expect(errors).toEqual([]));

test('all games have decodable, distinct local art and matching online filters',async({page})=>{
  await page.goto('/game.html');
  await expect(page.locator(visible)).toHaveCount(20);
  const check=await page.evaluate(async()=>{
    const ids=[...document.querySelectorAll('.mid-poster')].map(n=>n.dataset.cover);
    const art=[...document.querySelectorAll('#marquee,.mid-poster')].map(n=>getComputedStyle(n).backgroundImage);
    await Promise.all(art.map(src=>{
      const image=new Image();
      image.src=src.slice(5,-2);return image.decode();
    }));
    return [ids.sort(),Object.keys(ARCADE.LB.CFG).sort(),new Set(art).size,art.every(s=>s.startsWith('url("data:image/webp'))];
  });
  expect(check[0]).toEqual(check[1]);
  expect(check.slice(2)).toEqual([21,true]);
  await page.locator(tab('online')).click();
  expect(await page.locator(visible).evaluateAll(nodes=>nodes.map(n=>n.dataset.game).sort()))
    .toEqual(await page.locator('#netGamePick [data-g]').evaluateAll(nodes=>nodes.map(n=>n.dataset.g).sort()));
  await page.locator(tab('racing')).click();
  await expect(page.locator(visible)).toHaveCount(2);
  await page.keyboard.press('/');
  await page.keyboard.type('road riot');
  await expect(page.locator(visible)).toHaveCount(1);
  await page.locator('#midShuffle').click();
  await expect(page.locator('#rrScreen')).toBeVisible();
  await page.locator('#rrHomeBtn').click();
  await page.locator('#midSearch').focus();await page.keyboard.press('Escape');
  await expect(page.locator(visible)).toHaveCount(2);
});

for (const blocked of [true,false]) test('favorite, recent and return navigation with storage '+(blocked?'blocked':'enabled'), async({page})=>{
  if(blocked)await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Unavailable');}}));
  await page.setViewportSize({width:390,height:740});
  await page.goto('/game.html');
  const favorite=page.locator('[data-game=solitaire] .mid-favorite');
  await favorite.click();
  await expect(page.locator('#menuScreen')).toBeVisible();
  // WebKit may scroll a partially visible launch button before clicking it.
  await page.evaluate(()=>document.addEventListener('click',()=>{window.launchY=scrollY;},{capture:true,once:true}));
  await page.locator('#cardSO').click();
  const position=await page.evaluate(()=>window.launchY);
  expect(position).toBeGreaterThan(0);
  await page.locator('#soHomeBtn').click();
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(position,0);
  await page.locator(tab('recent')).click();
  await expect(page.locator(visible)).toHaveCount(1);
  await page.locator(tab('favorites')).click();
  await expect(page.locator('#cardSO')).toBeVisible();
  await page.reload();
  await page.locator(tab('favorites')).click();
  if(!blocked)await favorite.click();
  await expect(page.locator('#midEmpty')).toBeVisible();
  await expect(page.locator('#midShuffle')).toBeDisabled();
  await page.locator('#midEmpty button').click();
  await expect(page.locator(visible)).toHaveCount(20);
});

test('posters and controls fit through every responsive transition',async({page})=>{
  await page.goto('/game.html');
  await page.evaluate(()=>document.fonts.ready);
  for(const width of [320,356,390,396,430,651,768,801,931,1091,1191,1440]){
    await page.setViewportSize({width,height:750});
    const overflow=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('#midFilters,.mid-foot,.mid-tools')]
      .filter(el=>el.scrollWidth>el.clientWidth+3).map(el=>el.className||el.id||el.tagName));
    expect(overflow,width+'px').toEqual([]);
  }
  await page.locator('#cardRoadRiot').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#cardRU')).toBeFocused();
  const sound=page.locator('#midSound');
  await sound.click();await expect(sound).toHaveAttribute('aria-pressed','false');
  await page.locator('#recordsBtn').click();
  await expect(page.locator('#lbModal')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#lbModal')).toBeHidden();
});
