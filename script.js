(function(){
  var intro=document.getElementById('intro'), vid=document.getElementById('introVideo'),
      song=document.getElementById('song'), btn=document.getElementById('sound'),
      userMuted=false, closed=false, armed=false, priming=false;
  song.volume=.85;

  function ui(){ btn.classList.toggle('playing', !song.paused && !priming); }
  function startMusic(){
    if(userMuted) return;
    if(priming){ setTimeout(startMusic,150); return; }
    var pr=song.play();
    if(pr&&pr.then){ pr.then(ui).catch(function(){ ui(); armGesture(); }); } else ui();
  }
  function armGesture(){
    if(armed) return; armed=true;
    var evs=['pointerup','touchend','click','keydown'];
    function h(e){
      if(btn.contains(e.target)) return;
      startMusic();
      if(!song.paused){ evs.forEach(function(n){document.removeEventListener(n,h,true)}); }
    }
    evs.forEach(function(n){document.addEventListener(n,h,true)});
  }
  function closeIntro(){
    if(closed) return; closed=true;
    intro.classList.add('done');
    document.body.classList.add('show'); /* mulai animasi halaman utama */
    startMusic();
  }
  btn.addEventListener('click',function(){
    if(song.paused){ userMuted=false; song.play().then(ui).catch(ui); }
    else { userMuted=true; song.pause(); ui(); }
  });
  vid.addEventListener('ended',closeIntro);
  vid.addEventListener('error',closeIntro);
  song.addEventListener('play',ui); song.addEventListener('pause',ui);

  var gate=document.getElementById('gate'), enterBtn=document.getElementById('enter'),
      reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('gateLogo').src=document.querySelector('.logo img').src;
  function enter(){
    if(gate.classList.contains('gone')) return;
    gate.classList.add('gone');
    /* ketukan = izin suara dari browser: buka kunci audio dulu, lagu baru mulai setelah jeda */
    priming=true; song.volume=0;
    var pr=song.play();
    function unprime(){ song.pause(); song.currentTime=0; song.volume=.85; priming=false; ui(); }
    if(pr&&pr.then){ pr.then(unprime).catch(function(){ song.volume=.85; priming=false; }); } else { unprime(); }
    /* lagu mulai otomatis saat video selesai (lihat closeIntro) */
    if(reduced){ closeIntro(); return; }
    var p=vid.play();
    if(p&&p.catch){ p.catch(closeIntro); }
    setTimeout(closeIntro,4500);       /* cadangan kalau video macet */
  }
  enterBtn.addEventListener('click',enter);
})();
