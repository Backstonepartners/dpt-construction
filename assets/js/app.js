/* ============== DPT CONSTRUCTION — light / scroll journey ============== */
(function(){
  "use strict";
  var $ = function(s,c){return (c||document).querySelector(s);};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var journeyST = null;

  /* year */
  var yr = $("#yr"); if(yr) yr.textContent = new Date().getFullYear();

  /* preloader */
  var pre = $("#pre");
  function hidePre(){ if(pre) pre.classList.add("done"); }
  window.addEventListener("load", function(){ setTimeout(hidePre, 350); });
  setTimeout(hidePre, 3500);

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if(!reduce && window.Lenis){
    lenis = new Lenis({ duration:1.1, smoothWheel:true });
    function raf(t){ lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
  }
  function scrollTo(target){
    if(lenis) lenis.scrollTo(target, { duration:1.2 });
    else window.scrollTo({ top:(typeof target==="number"?target:0), behavior:"smooth" });
  }

  /* anchor links */
  $$('a[href^="#"]').forEach(function(a){
    a.addEventListener("click", function(e){
      var id = a.getAttribute("href");
      if(id.length < 2) return;
      var t = $(id); if(!t) return;
      e.preventDefault();
      closeMenu();
      if(journeyST && t === $(".journey")){ scrollTo(journeyST.start + 2); return; }
      if(lenis) lenis.scrollTo(t, { duration:1.2, offset:-10 });
      else t.scrollIntoView({ behavior:"smooth" });
    });
  });

  /* ---------- nav ---------- */
  var nav = $("#nav");
  function onScroll(){ if(nav) nav.classList.toggle("scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive:true }); onScroll();

  var burger = $("#burger"), menu = $("#mobilemenu");
  function closeMenu(){ if(menu){ menu.classList.remove("open"); burger.classList.remove("open"); burger.setAttribute("aria-expanded","false"); } }
  if(burger){
    burger.addEventListener("click", function(){
      var open = menu.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", open?"true":"false");
    });
  }

  /* ---------- reveal ---------- */
  if("IntersectionObserver" in window){
    var io = new IntersectionObserver(function(ents){
      ents.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold:0.12, rootMargin:"0px 0px -8% 0px" });
    $$(".reveal").forEach(function(el){ io.observe(el); });
    // make sure first-viewport reveals fire even without scroll
    requestAnimationFrame(function(){
      $$(".reveal").forEach(function(el){
        var r = el.getBoundingClientRect();
        if(r.top < window.innerHeight * 0.92) el.classList.add("in");
      });
    });
  } else { $$(".reveal").forEach(function(el){ el.classList.add("in"); }); }

  /* ---------- journey: one connected showroom (camera pan + zoom) ---------- */
  var journey = $(".journey");
  var showroom = $("#showroom"), camimg = $("#camimg");
  var svcs = $$(".svc", journey), tabs = $$("#jtabs button");
  var jbar = $("#jbar"), jnow = $("#jnow");
  var prevLabel = $("#jprevlabel"), nextLabel = $("#jnextlabel");
  var prevBtn = $("#jprev"), nextBtn = $("#jnext");
  var NAMES = ["Kitchens","Bathrooms","Bedrooms & living","Restorations"];
  // zone centres within the showroom image (fraction of rendered picture) + zoom
  var ZONES = [
    { fx:0.165, fy:0.46, s:1.95 },  // kitchen (left)
    { fx:0.405, fy:0.52, s:1.95 },  // bathroom
    { fx:0.610, fy:0.55, s:1.95 },  // bedroom & living
    { fx:0.845, fy:0.52, s:1.95 }   // restoration (right)
  ];
  var N = svcs.length, cur = -1, lastP = 0;

  function clamp(v,lo,hi){ return v<lo?lo:(v>hi?hi:v); }
  function lerp(a,b,t){ return a + (b-a)*t; }

  // apply the camera for an EXACT scene position (continuous, scrubbed to scroll)
  function setCam(fx, fy, s){
    if(!camimg || !showroom || !camimg.naturalWidth) return;
    var sw = showroom.clientWidth, sh = showroom.clientHeight;
    var NR = camimg.naturalWidth / camimg.naturalHeight, SR = sw / sh, rw, rh;
    // object-fit: cover — rendered picture always covers the stage
    if(SR >= NR){ rw = sw; rh = sw / NR; } else { rh = sh; rw = rh * NR; }
    var tx = -(fx - 0.5) * rw * s;
    var ty = -(fy - 0.5) * rh * s;
    // clamp so the picture never exposes a gap at the edges
    var halfW = rw * s / 2, halfH = rh * s / 2;
    var txMax = halfW - sw / 2, tyMax = halfH - sh / 2;
    tx = clamp(tx, -txMax, txMax);
    ty = clamp(ty, -tyMax, tyMax);
    if(window.gsap){ gsap.set(camimg, { x:tx, y:ty, scale:s }); }
    else { camimg.style.transform = "translate("+tx+"px,"+ty+"px) scale("+s+")"; }
  }

  // map a 0..1 scroll progress to a continuous camera position between zones
  function applyProgress(p){
    lastP = p;
    var seg = clamp(p, 0, 1) * (N - 1);
    var a = Math.floor(seg), b = Math.min(a + 1, N - 1), t = seg - a;
    var za = ZONES[a], zb = ZONES[b];
    // ease the blend a touch so each room "settles" before moving on
    var te = t * t * (3 - 2 * t); // smoothstep
    setCam(lerp(za.fx, zb.fx, te), lerp(za.fy, zb.fy, te), lerp(za.s, zb.s, te));
  }

  function setActiveInfo(i){
    if(!N) return;
    i = clamp(i, 0, N - 1);
    if(i === cur) return;
    cur = i;
    svcs.forEach(function(s,k){ s.classList.toggle("is-active", k===i); });
    tabs.forEach(function(t,k){ t.classList.toggle("on", k===i); });
    if(jnow) jnow.textContent = ("0"+(i+1)).slice(-2);
    if(prevLabel) prevLabel.textContent = NAMES[((i-1)%N+N)%N];
    if(nextLabel) nextLabel.textContent = NAMES[(i+1)%N];
  }

  var canAnimate = !reduce && window.gsap && window.ScrollTrigger && journey && showroom && N > 1 && window.innerWidth > 760;

  if(canAnimate){
    gsap.registerPlugin(ScrollTrigger);
    if(lenis) lenis.on("scroll", ScrollTrigger.update);

    // make sure the first frame is correct once the image is ready
    function initFrame(){ applyProgress(lastP); setActiveInfo(Math.round(lastP*(N-1))); ScrollTrigger.refresh(); }
    if(camimg.complete && camimg.naturalWidth){ initFrame(); }
    else { camimg.addEventListener("load", initFrame); }

    var st = ScrollTrigger.create({
      trigger: journey,
      start: "top top",
      end: function(){ return "+=" + Math.round(window.innerHeight * (N - 1) * 1.15); },
      pin: true,
      pinSpacing: true,
      invalidateOnRefresh: true,
      // scrub while scrolling; gently settle on the nearest room when you stop
      snap: { snapTo: 1/(N-1), duration: {min:0.25, max:0.7}, delay: 0.08, ease: "power2.inOut" },
      onRefresh: function(){ applyProgress(lastP); },
      onUpdate: function(self){
        var p = self.progress;
        if(jbar) jbar.style.transform = "scaleX(" + Math.max(0.05, p) + ")";
        applyProgress(p);                       // continuous camera, scrubbed to scroll
        setActiveInfo(Math.round(p * (N - 1))); // info swaps at the nearest zone
      }
    });
    journeyST = st;

    function jumpTo(i){
      i = ((i % N) + N) % N;
      var frac = i/(N-1);
      scrollTo(st.start + frac * (st.end - st.start));  // smooth-scrolls, camera travels through
    }
    tabs.forEach(function(btn, i){ btn.addEventListener("click", function(){ jumpTo(i); }); });
    if(prevBtn) prevBtn.addEventListener("click", function(){ jumpTo(cur-1); });
    if(nextBtn) nextBtn.addEventListener("click", function(){ jumpTo(cur+1); });

    /* hero image settle */
    var hv = $(".hero__visual img");
    if(hv){ gsap.fromTo(hv, { scale:1.12 }, { scale:1, duration:1.4, ease:"power3.out" }); }
  } else {
    /* fallback: whole showroom shown, info blocks stacked (reduced motion / mobile / no gsap) */
    if(journey) journey.classList.add("is-static");
    cur = 0;
    svcs.forEach(function(s,k){ s.classList.toggle("is-active", k===0); });
    tabs.forEach(function(btn, i){
      btn.classList.toggle("on", i===0);
      btn.addEventListener("click", function(){
        var p = svcs[i]; if(p){ cur=i; svcs.forEach(function(s,k){ s.classList.toggle("is-active", k===i); }); tabs.forEach(function(t,k){ t.classList.toggle("on", k===i); });
          (lenis ? lenis.scrollTo(p,{offset:-70}) : p.scrollIntoView({ behavior:"smooth", block:"start" })); }
      });
    });
  }

  /* ---------- estimate form ---------- */
  var form = $("#estimateForm"), note = $("#formnote");
  if(form){
    form.addEventListener("submit", function(e){
      e.preventDefault();
      var name = $("#n").value.trim(), phone = $("#p").value.trim();
      if(!name || !phone){ note.textContent = "Please add your name and a phone number."; note.style.color = "#D64545"; return; }
      note.style.color = ""; note.textContent = "Thanks, " + name.split(" ")[0] + " — we'll be in touch shortly.";
      form.reset();
    });
  }
})();
