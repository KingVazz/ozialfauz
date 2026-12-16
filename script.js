(function(){
  var intro=document.getElementById('intro'), vid=document.getElementById('introVideo'),
      song=document.getElementById('song'), btn=document.getElementById('sound'),
      gate=document.getElementById('gate'), enterBtn=document.getElementById('enter'),
      userMuted=false, closed=false, armed=false, priming=false, fallback=null, resumeAfter=false,
      reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  song.volume=.85;

  function ui(){ btn.classList.toggle('playing', !song.paused && !priming); }

  /* Lagu HANYA boleh mulai setelah video selesai (closed = true) */
  function startMusic(){
    if(!closed || userMuted) return;
    if(document.hidden){ resumeAfter=true; return; } /* tab sedang tidak dilihat: tunda sampai kembali */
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
    clearTimeout(fallback);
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

  document.getElementById('gateLogo').src=document.querySelector('.logo img').src;

  function enter(){
    if(gate.classList.contains('gone')) return;
    gate.classList.add('gone');

    /* Ketukan = izin suara dari browser. Buka kunci audio secara diam-diam (muted), lalu jeda lagi. */
    priming=true; song.muted=true;
    var pr=song.play();
    function unprime(){ song.pause(); song.currentTime=0; song.muted=false; priming=false; ui(); }
    if(pr&&pr.then){ pr.then(unprime).catch(function(){ song.muted=false; priming=false; }); } else { unprime(); }

    if(reduced){ closeIntro(); return; }

    var p=vid.play();
    if(p&&p.catch){ p.catch(closeIntro); }

    /* Cadangan hanya kalau video tidak pernah mulai. Setelah video mulai, timer dihitung dari durasi videonya. */
    fallback=setTimeout(closeIntro,8000);
    vid.addEventListener('playing',function(){
      clearTimeout(fallback);
      fallback=setTimeout(closeIntro,((vid.duration||3)-vid.currentTime+1.5)*1000);
    },{once:true});
  }
  /* Jeda lagu saat pengunjung keluar dari halaman/browser, lanjut saat kembali */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){
      resumeAfter=!song.paused;
      if(resumeAfter) song.pause();
    } else if(resumeAfter && closed && !userMuted){
      resumeAfter=false;
      var r=song.play(); if(r&&r.catch) r.catch(armGesture);
    }
  });
  window.addEventListener('pagehide',function(){ if(!song.paused) song.pause(); });

  enterBtn.addEventListener('click',enter);
})();