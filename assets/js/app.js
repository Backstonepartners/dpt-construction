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

  /* ---------- journey: centered scenes (ICG-style) ---------- */
  var journey = $(".journey"), stage = $("#stage");
  var svcs = $$(".svc", journey), tabs = $$("#jtabs button");
  var jbar = $("#jbar"), jnow = $("#jnow");
  var prevLabel = $("#jprevlabel"), nextLabel = $("#jnextlabel");
  var prevBtn = $("#jprev"), nextBtn = $("#jnext");
  var NAMES = ["Kitchens","Bathrooms","Bedrooms & living","Restorations"];
  var N = svcs.length, cur = -1;

  function setActive(i){
    if(!N) return;
    i = ((i % N) + N) % N;
    if(i === cur) return;
    cur = i;
    svcs.forEach(function(s,k){ s.classList.toggle("is-active", k===i); });
    tabs.forEach(function(t,k){ t.classList.toggle("on", k===i); });
    if(jnow) jnow.textContent = ("0"+(i+1)).slice(-2);
    if(prevLabel) prevLabel.textContent = NAMES[((i-1)%N+N)%N];
    if(nextLabel) nextLabel.textContent = NAMES[(i+1)%N];
  }
  setActive(0);

  var canAnimate = !reduce && window.gsap && window.ScrollTrigger && journey && stage && N > 1 && window.innerWidth > 760;

  if(canAnimate){
    gsap.registerPlugin(ScrollTrigger);
    if(lenis) lenis.on("scroll", ScrollTrigger.update);

    var st = ScrollTrigger.create({
      trigger: journey,
      start: "top top",
      end: function(){ return "+=" + Math.round(window.innerHeight * N * 0.85); },
      pin: true,
      pinSpacing: true,
      invalidateOnRefresh: true,
      snap: { snapTo: 1/(N-1), duration: {min:0.15, max:0.5}, ease: "power1.inOut" },
      onUpdate: function(self){
        if(jbar) jbar.style.transform = "scaleX(" + Math.max(0.08, self.progress) + ")";
        setActive(Math.round(self.progress * (N-1)));
      }
    });
    journeyST = st;

    function jumpTo(i){
      i = ((i % N) + N) % N;
      var frac = i/(N-1);
      scrollTo(st.start + frac * (st.end - st.start));
    }
    tabs.forEach(function(btn, i){ btn.addEventListener("click", function(){ jumpTo(i); }); });
    if(prevBtn) prevBtn.addEventListener("click", function(){ jumpTo(cur-1); });
    if(nextBtn) nextBtn.addEventListener("click", function(){ jumpTo(cur+1); });

    /* hero image settle */
    var hv = $(".hero__visual img");
    if(hv){ gsap.fromTo(hv, { scale:1.12 }, { scale:1, duration:1.4, ease:"power3.out" }); }

    ScrollTrigger.refresh();
  } else {
    /* fallback: all scenes stacked (reduced motion / mobile / no gsap) */
    if(journey) journey.classList.add("is-static");
    tabs.forEach(function(btn, i){
      btn.addEventListener("click", function(){
        setActive(i);
        var p = svcs[i]; if(p) (lenis ? lenis.scrollTo(p,{offset:-70}) : p.scrollIntoView({ behavior:"smooth", block:"start" }));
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
