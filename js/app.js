(() => {
  const stage = document.getElementById("stage");
  const layer = document.getElementById("slide-layer");
  const counter = document.getElementById("counter");
  const progress = document.getElementById("progress");
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  const fullscreen = document.getElementById("fullscreen");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DURATION = reducedMotion ? 1 : 620;
  let current = 0;
  let busy = false;
  let pointerStart = null;
  let activeAnimations = [];

  function resizeStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }

  function makeSlide(index) {
    const data = window.SLIDES[index];
    const section = document.createElement("section");
    section.className = "slide" + (data.type === "cover" ? " cover" : "");
    section.dataset.index = String(index);
    section.setAttribute("aria-label", `페이지 ${index + 1}`);
    if (data.type !== "cover") {
      section.innerHTML = `
        <header class="slide-heading">
          <div><div class="kicker">${data.kicker || ""}</div><h2>${data.title || ""}</h2></div>
          <span class="tag">${String(index + 1).padStart(2,"0")} / 12</span>
        </header>
        ${data.html}
      `;
    } else {
      section.innerHTML = data.html;
    }
    return section;
  }

  function updateControls() {
    counter.textContent = `${String(current + 1).padStart(2,"0")} / ${String(window.SLIDES.length).padStart(2,"0")}`;
    progress.style.width = `${((current + 1) / window.SLIDES.length) * 100}%`;
    prev.disabled = current === 0;
    next.disabled = current === window.SLIDES.length - 1;
  }

  function rectMap(root) {
    const map = new Map();
    root.querySelectorAll("[data-morph]").forEach(el => {
      const key = el.dataset.morph;
      if (!map.has(key)) map.set(key, el.getBoundingClientRect());
    });
    return map;
  }

  function transitionTo(target) {
    if (busy || target < 0 || target >= window.SLIDES.length || target === current) return;
    busy = true;
    activeAnimations.forEach(a => a.cancel());
    activeAnimations = [];

    const oldSlide = layer.querySelector(".slide");
    const oldRects = oldSlide ? rectMap(oldSlide) : new Map();
    const newSlide = makeSlide(target);
    newSlide.style.visibility = "hidden";
    layer.appendChild(newSlide);
    const newRects = rectMap(newSlide);
    newSlide.style.visibility = "visible";

    const oldIndex = current;
    current = target;
    updateControls();

    if (reducedMotion) {
      if (oldSlide) oldSlide.remove();
      busy = false;
      return;
    }

    const direction = target > oldIndex ? 1 : -1;
    if (oldSlide) {
      const oldFade = oldSlide.animate(
        [{opacity:1, transform:"translateX(0px)"},{opacity:0.18,transform:`translateX(${-direction * 24}px)`}],
        {duration:DURATION, easing:"ease-out", fill:"forwards"}
      );
      activeAnimations.push(oldFade);
    }

    newSlide.animate(
      [{opacity:0.55,transform:`translateX(${direction * 20}px)`},{opacity:1,transform:"translateX(0px)"}],
      {duration:DURATION, easing:"cubic-bezier(.22,1,.36,1)", fill:"both"}
    );

    newSlide.querySelectorAll("[data-morph]").forEach(el => {
      const key = el.dataset.morph;
      const from = oldRects.get(key);
      const to = newRects.get(key);
      if (!from || !to) return;
      const stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
      const dx = (from.left - to.left) / stageScale;
      const dy = (from.top - to.top) / stageScale;
      const sx = Math.max(.55, Math.min(1.8, from.width / Math.max(1,to.width)));
      const sy = Math.max(.55, Math.min(1.8, from.height / Math.max(1,to.height)));
      const anim = el.animate([
        {transformOrigin:"top left", transform:`translate(${dx}px,${dy}px) scale(${sx},${sy})`, opacity:.82},
        {transformOrigin:"top left", transform:"translate(0,0) scale(1,1)", opacity:1}
      ], {duration:DURATION, easing:"cubic-bezier(.22,1,.36,1)", fill:"both"});
      el.classList.add("morphing");
      activeAnimations.push(anim);
      anim.onfinish = () => el.classList.remove("morphing");
    });

    window.setTimeout(() => {
      if (oldSlide && oldSlide.isConnected) oldSlide.remove();
      newSlide.querySelectorAll("[data-morph]").forEach(el => {
        el.style.removeProperty("transform");
        el.style.removeProperty("opacity");
      });
      busy = false;
      activeAnimations = [];
    }, DURATION + 50);
  }

  function nextSlide(){ transitionTo(current + 1); }
  function previousSlide(){ transitionTo(current - 1); }

  prev.addEventListener("click", previousSlide);
  next.addEventListener("click", nextSlide);
  fullscreen.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (_) { /* 일부 전자칠판 브라우저는 전체 화면 API를 제한할 수 있음 */ }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") {
      event.preventDefault(); nextSlide();
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault(); previousSlide();
    } else if (event.key === "Home") {
      event.preventDefault(); transitionTo(0);
    } else if (event.key === "End") {
      event.preventDefault(); transitionTo(window.SLIDES.length - 1);
    } else if (event.key.toLowerCase() === "f") {
      fullscreen.click();
    }
  });

  stage.addEventListener("pointerdown", event => {
    if (event.target.closest("button,a")) return;
    pointerStart = {x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  stage.addEventListener("pointerup", event => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    if (dx < 0) nextSlide(); else previousSlide();
  });
  stage.addEventListener("pointercancel", () => { pointerStart = null; });

  window.addEventListener("resize", resizeStage, {passive:true});
  window.addEventListener("orientationchange", resizeStage, {passive:true});
  resizeStage();
  layer.appendChild(makeSlide(0));
  updateControls();
})();