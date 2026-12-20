// One library for all the cabinets. Keep the launch buttons and their engine bindings.
(() => {
  const menu = document.getElementById('menuScreen');
  if (!menu || !window.ARCADE) return;
  const grid = document.getElementById('gameCards');
  const {LB, Sound} = window.ARCADE;
  // id, launch button, genre, maximum human seats, online play
  const catalogue = [
    ['riot', 'cardRoadRiot', 'racing', 1, false],
    ['rumble', 'cardRU', 'sports', 2, true],
    ['claw', 'cardCL', 'action', 2, true],
    ['pool', 'cardPool', 'sports', 2, true],
    ['ladder', 'cardLW', 'sports', 2, true],
    ['shooter', 'cardSH', 'action', 2, true],
    ['racing', 'cardRacing', 'racing', 8, true],
    ['chicken', 'cardKH', 'action', 2, true],
    ['pinball', 'cardPinball', 'action', 2, false],
    ['camper', 'cardGC', 'action', 1, false],
    ['poker', 'cardPoker', 'cards', 2, true],
    ['hockey', 'cardAH', 'sports', 2, true],
    ['ttt', 'cardTTT', 'board', 2, true],
    ['chess', 'cardChess', 'board', 2, true],
    ['checkers', 'cardCheckers', 'board', 2, true],
    ['faygo', 'cardFaygo', 'board', 2, true],
    ['bj', 'cardBJ', 'cards', 1, false],
    ['memory', 'cardMM', 'cards', 2, true],
    ['solitaire', 'cardSO', 'cards', 1, false],
    ['j31', 'cardJ31', 'cards', 2, true],
  ];
  const icons = {
    home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
    grid:'<path fill="currentColor" stroke="none" d="M2 2h8.5v8.5H2zm11.5 0H22v8.5h-8.5zM2 13.5h8.5V22H2zm11.5 0H22V22h-8.5z"/>',
    action:'<path fill="currentColor" d="M13 2 4 14h7l-1 8 10-13h-8z"/>',
    sports:'<circle cx="12" cy="12" r="10"/><path d="m5 5 14 14M5 19 19 5M10 2Q8 8 2 10m20 4q-6 2-8 8"/>',
    racing:'<path d="M3 22V4c6-5 12 4 18-1v12c-6 5-12-4-18 1"/><path stroke="none" fill="currentColor" d="M3 4q3-2 6-1v6q-3-1-6 1zm6 5 6 1v6l-6-1zm6 1V4q3 1 6-1v6q-3 2-6 1z"/>',
    cards:'<path fill="currentColor" d="M12 2S3 9 3 13a5 5 0 0 0 8 3q0 3-3 5h8q-3-2-3-5a5 5 0 0 0 8-3c0-4-9-11-9-11Z"/>',
    board:'<path d="M5 21h14l-2-4H7zm3-7c2-2 2-6 2-6L8 7V3h3v2h2V3h3v4l-2 1s0 4 2 6z"/>',
    heart:'<path d="M12 21 3.8 12.8C-1 7.6 5.2-.2 11 5.2l1 1 1-1c5.8-5.4 12 2.4 7.2 7.6Z"/>',
    recent:'<path d="M3 10a9 9 0 1 1 1.3 7M3 4v6h5m4-3v5l3 2"/>',
    online:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
    shuffle:'<path d="M3 5h2c6 0 8 14 14 14h2m-3 3 3-3-3-3M3 19h2q2 0 4-3m6-8q2-3 4-3h2m-3-3 3 3-3 3"/>',
    trophy:'<path d="M6 3h12v4c0 5-3 8-6 8s-6-3-6-8zM6 5H2v2q0 5 6 5m10-7h4v2q0 5-6 5m-4 3v4m-5 2h10l-2-2H9z"/>',
    sound:'<path d="M3 9v6h4l5 4V5L7 9zm13-1q3 4 0 8m3-11q6 7 0 14"/>',
    mute:'<path d="M3 9v6h4l5 4V5L7 9zm13 0 6 6m0-6-6 6"/>',
    player:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2c0-7 16-7 16 0v2"/>',
    players:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-2c0-7 14-7 14 0v2m0-18a4 4 0 0 1 0 8m2 3q4 1 4 5v2"/>',
    play:'<path fill="currentColor" stroke="none" d="M5 3Q5 1 7 2L22 11Q23.5 12 22 13L7 22Q5 23 5 21Z"/>',
  };
  const icon = key => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
  // Use the same recognizable controls at every cabinet. Original image
  // boxes keep the per-game touch positions; sound follows setSoundIcons.
  for (const button of document.querySelectorAll('.screen .ctl-row .img-btn.icon')) {
    const key = button.matches('.lb-mini') ? 'trophy' :
      /homeBtn$/i.test(button.id) ? 'home' : /soundBtn$/i.test(button.id) ? 'sound' : null;
    if (!key || !button.querySelector('img')) continue;
    button.dataset.midIcon=key;
    button.insertAdjacentHTML('beforeend',icon(key)+(key==='sound'?icon('mute'):''));
  }
  const accents={camper:'#b5f55b',pinball:'#ff74bd',hockey:'#7de9f2',chess:'#d5b0ff',
    checkers:'#baf174',ttt:'#ff6d55',faygo:'#ffd682',bj:'#ffd471',memory:'#6cd9ff',
    solitaire:'#83e4b0',j31:'#ff967a'};
  for(const [id,accent] of Object.entries(accents)){
    const logo=document.querySelector('#'+LB.CFG[id].screen+' .game-logo');
    if(!logo)continue;
    const title=document.createElement('h1');
    title.className='mid-title';
    title.style.setProperty('--title-ink',accent);
    const words=LB.CFG[id].name.split(' ');
    const last=document.createElement('em');
    last.textContent=words.pop();
    title.append(words.join(' ')+' ',last);
    logo.replaceChildren(title);
  }
  const tabs = [
    ['all','All games','grid'], ['action','Action'], ['sports','Sports'], ['racing','Racing'],
    ['board','Board'], ['cards','Cards'], ['online','Online'], ['favorites','Favorites','heart'], ['recent','Recent'],
  ];
  const storage = gameStore('pa_midway_');
  const readList = key => {
    const raw = storage.get(key, {}).ids;
    return new Set(Array.isArray(raw) ? raw.filter(k => Object.hasOwn(LB.CFG,k)) : []);
  };
  let recent = readList('recent');
  const favorites = readList('favorites');
  let category = 'all', lastLaunch = null, previousY = 0;
  const marque = document.getElementById('marquee');
  marque.innerHTML = '<h1 class="mid-sr">Psychopathic Arcade</h1>';
  grid.insertAdjacentHTML('beforebegin',
    '<div class="mid-tools"><h2><i aria-hidden="true"></i>Game Room</h2><div class="mid-rule"></div>'+
    '<label class="mid-search">'+icon('search')+'<input type="search" id="midSearch" placeholder="Search games" aria-label="Search games" autocomplete="off" spellcheck="false"></label>'+
    '<button id="midShuffle" aria-label="Random game" title="Random game">'+icon('shuffle')+'<span>Random</span></button>'+
    '<button id="midSound"></button></div>'+
    '<nav id="midFilters" aria-label="Game filters">'+tabs.map(([id,label,glyph]) =>
      '<button data-filter="'+id+'" aria-pressed="false">'+icon(glyph||id)+label+'</button>').join('')+'</nav>'+
    '<div role="status" class="mid-sr" id="midCount"></div>');
  grid.insertAdjacentHTML('afterend','<div id="midEmpty" hidden><p></p><button>Show all games</button></div>');
  const records = document.getElementById('recordsBtn');
  records.className = '';
  records.innerHTML = icon('trophy')+'<span>Leaderboards</span>';
  records.setAttribute('aria-label','Leaderboards');
  records.title = 'Leaderboards';
  const sound = document.getElementById('midSound');
  sound.before(records);
  function updateSound() {
    sound.title = Sound.on ? 'Mute sound' : 'Enable sound';
    sound.setAttribute('aria-label',sound.title);
    sound.setAttribute('aria-pressed',String(Sound.on));
    sound.innerHTML = icon(Sound.on?'sound':'mute');
  }
  sound.onclick = () => { toggleSound(); updateSound(); };
  updateSound();

  const search = document.getElementById('midSearch');
  const shuffle = document.getElementById('midShuffle');
  const filters = document.getElementById('midFilters');
  const empty = document.getElementById('midEmpty');
  const normalize = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'');
  const games = catalogue.map(([id, buttonId, genre, seats, online]) => {
    const name = LB.CFG[id].name;
    const play = document.getElementById(buttonId);
    const cabinet = document.createElement('article');
    cabinet.className = 'mid-cabinet';
    cabinet.dataset.game = id;
    const favorite = document.createElement('button');
    favorite.className = 'mid-favorite';
    favorite.innerHTML = icon('heart');
    function mark() {
      const saved = favorites.has(id);
      favorite.title = saved ? 'Remove from favorites' : 'Add to favorites';
      favorite.setAttribute('aria-label',favorite.title+' · '+name);
      favorite.setAttribute('aria-pressed',String(saved));
    }
    favorite.onclick = () => {
      if (favorites.has(id)) favorites.delete(id);
      else favorites.add(id);
      storage.set('favorites',{ids:[...favorites]});
      mark();
      if (category==='favorites') {
        render();
        (visible()[0]?.favorite || empty.querySelector('button')).focus({preventScroll:true});
      }
    };
    mark();
    // Several engines still paint their own menu previews. Keep those nodes bound
    // for the engine, but use the same poster proportions for every title here.
    const legacy = document.createElement('span');
    legacy.hidden = true;
    legacy.append(...play.childNodes);
    play.className = 'mid-play';
    play.append(legacy);
    play.setAttribute('aria-label','Play '+name);
    const mode = seats===1 ? '1 player' : '1–'+seats+' players';
    play.insertAdjacentHTML('beforeend','<span class="mid-poster" data-cover="'+id+'"></span>'+
      '<span class="mid-foot">'+icon(seats===1?'player':'players')+mode+
      (online?'<span class="mid-online">Online</span>':'')+
      '<span class="mid-playmark">Play'+icon('play')+'</span></span>');
    play.addEventListener('click',() => {
      previousY = window.scrollY;
      lastLaunch = play;
      recent = new Set([id,...recent]);
      storage.set('recent',{ids:[...recent]});
    },true);
    cabinet.append(play,favorite);
    grid.append(cabinet);
    return {id,genre,online,cabinet,play,favorite,match:normalize(name)};
  });
  const visible = () => games.filter(g=>!g.cabinet.hidden)
    .sort((a,b)=>Number(a.cabinet.style.order)-Number(b.cabinet.style.order));
  function render() {
    const query = normalize(search.value);
    const order = [...recent];
    for (const game of games) {
      const matches = category==='all' || category===game.genre || (category==='online' && game.online)
        || (category==='favorites' && favorites.has(game.id)) || (category==='recent' && recent.has(game.id));
      game.cabinet.hidden = !matches || !game.match.includes(query);
      game.cabinet.style.order = category==='recent' ? String(order.indexOf(game.id)) : '';
    }
    for (const tab of filters.children) tab.setAttribute('aria-pressed',String(category===tab.dataset.filter));
    const count = visible().length;
    document.getElementById('midCount').textContent = count+(count===1?' game':' games');
    shuffle.disabled = count===0;
    empty.hidden = count!==0;
    empty.firstElementChild.textContent = !query && category==='favorites' ? 'Tap the heart on a game to save it here.'
      : !query && category==='recent' ? 'Games you play will appear here.' : 'No games match this search.';
  }
  filters.onclick = event => {
    const tab = event.target.closest('button');
    if (!tab) return;
    category = tab.dataset.filter;
    render();
  };
  empty.querySelector('button').onclick = () => {
    search.value=''; category='all'; render();
    filters.firstElementChild.focus();
  };
  shuffle.onclick = () => {
    const pool = visible();
    pool[Math.floor(Math.random()*pool.length)]?.play.click();
  };
  search.addEventListener('input',render);
  search.addEventListener('keydown',event=>{
    if (event.key==='Enter' && visible().length===1) visible()[0].play.click();
  });
  grid.addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || !event.key.startsWith('Arrow')) return;
    const games = visible();
    const i = games.findIndex(g => g.cabinet.contains(event.target));
    if (i===-1) return;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const offset = {ArrowLeft:-1,ArrowRight:1,ArrowDown:columns,ArrowUp:-columns}[event.key];
    if (!offset) return;
    event.preventDefault();
    const next = games[i+offset];
    if (next) (event.target===games[i].favorite ? next.favorite : next.play).focus();
  });
  new MutationObserver(() => {
    if (menu.hidden) return;
    updateSound();
    if (!lastLaunch) return;
    render();
    lastLaunch.focus({preventScroll:true});
    window.scrollTo(0,previousY);
    lastLaunch = null;
  }).observe(menu,{attributes:true,attributeFilter:['hidden']});
  const scores = document.getElementById('lbModal');
  document.addEventListener('keydown',event=>{
    if(menu.hidden || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey)return;
    if(!scores.hidden) {
      if(event.key==='Escape' && document.getElementById('lbEntry').hidden){
        document.getElementById('lbClose').click();
        records.focus({preventScroll:true});
      }
      return;
    }
    if(event.key==='/' && event.target!==search){
      event.preventDefault();search.focus();search.select();
    }else if(event.key==='Escape' && event.target===search){
      search.value='';render();search.blur();
    }
  });
  render();
  document.body.classList.add('midway');
})();
