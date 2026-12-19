/* ============== DPT CONSTRUCTION — light / scroll journey ============== */
(function(){
  "use strict";
  var $ = function(s,c){return (c||document).querySelector(s);};
  var $$ = function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s));};
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
  var IMG = "assets/img/spaces/";
  var journeyST = null;

  /* year */
  var yr = $("#yr"); if(yr) yr.textContent = new Date().getFullYear();

  /* bind panel images */
  $$(".panel__img[data-img]").forEach(function(el){
    el.style.backgroundImage = "url('"+IMG+el.getAttribute("data-img")+".webp')";
  });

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

  /* ---------- horizontal journey ---------- */
  var journey = $(".journey"), track = $("#track");
  var tabs = $$("#jtabs button"), jbar = $("#jbar"), jnow = $("#jnow");
  var titlePanels = $$(".panel--title", track);

  function setActive(i){
    if(i<0) i=0; if(i>tabs.length-1) i=tabs.length-1;
    tabs.forEach(function(t,k){ t.classList.toggle("on", k===i); });
    if(jnow) jnow.textContent = ("0"+(i+1)).slice(-2);
  }

  var canAnimate = !reduce && window.gsap && window.ScrollTrigger && journey && track;

  if(canAnimate){
    gsap.registerPlugin(ScrollTrigger);
    if(lenis) lenis.on("scroll", ScrollTrigger.update);

    var getDist = function(){ return Math.max(0, track.scrollWidth - window.innerWidth); };

    var hTween = gsap.to(track, {
      x: function(){ return -getDist(); },
      ease: "none",
      scrollTrigger: {
        trigger: journey,
        start: "top top",
        end: function(){ return "+=" + getDist(); },
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: function(self){ if(jbar) jbar.style.transform = "scaleX("+self.progress+")"; }
      }
    });
    var st = hTween.scrollTrigger; journeyST = st;

    /* active tab per service */
    titlePanels.forEach(function(p, i){
      ScrollTrigger.create({
        trigger: p, containerAnimation: hTween,
        start: "left 55%",
        onEnter: function(){ setActive(i); },
        onLeaveBack: function(){ setActive(i-1); }
      });
    });

    /* subtle parallax on each image */
    $$(".panel--img .panel__img").forEach(function(im){
      gsap.fromTo(im, { scale:1.14 }, { scale:1, ease:"none",
        scrollTrigger:{ trigger: im.closest(".panel--img"), containerAnimation: hTween,
          start:"left right", end:"right left", scrub:true } });
    });

    /* tab click -> scroll to that service */
    tabs.forEach(function(btn, i){
      btn.addEventListener("click", function(){
        var p = titlePanels[i]; if(!p) return;
        var x = Math.min(Math.max(0, p.offsetLeft - window.innerWidth*0.08), getDist());
        scrollTo(st.start + x);
      });
    });

    /* hero image settle */
    var hv = $(".hero__visual img");
    if(hv){ gsap.fromTo(hv, { scale:1.12 }, { scale:1, duration:1.4, ease:"power3.out" }); }

    ScrollTrigger.refresh();
  } else {
    /* fallback: static horizontal strip */
    if(journey) journey.classList.add("is-static");
    tabs.forEach(function(btn, i){
      btn.addEventListener("click", function(){
        setActive(i);
        var p = titlePanels[i]; if(p) p.scrollIntoView({ behavior:"smooth", inline:"start", block:"nearest" });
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
