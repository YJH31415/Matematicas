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
    // 자동 모핑 키: 모든 주요 텍스트·카드·도형을 전환 대상에 포함
    const morphSelectors = [
      ".slide-heading", ".eyebrow", ".kicker", "h1", "h2", "h3",
      ".card", ".mini-card", ".placeholder", ".callout", ".tag",
      ".process-item", ".step-card", ".reference", ".result-card",
      ".diagram", ".matrix-expression", ".matrix-product", ".equation",
      ".bullet-list li", ".lead", ".presenter", ".number", ".footer-note"
    ];
    morphSelectors.forEach(selector => {
      section.querySelectorAll(selector).forEach((el, index) => {
        // 연결 카드 내부는 부모 카드의 변형을 그대로 따라가므로 독립 키를 만들지 않는다.
        const linkedCard = el.closest(
          '[data-morph="sensor"], [data-morph="mirror"], [data-morph="computer"], ' +
          '[data-morph="vector"], [data-morph="matrix"], [data-morph="output"]'
        );
        if (linkedCard && linkedCard !== el) return;
        if (!el.hasAttribute("data-morph")) el.dataset.morph = "auto:" + selector + ":" + index;
      });
    });

    // 5·6페이지의 연결 카드는 카드 전체만 모핑한다.
    // 내부 제목·숫자·태그·행렬 등에 부여된 자동 키를 제거해
    // 부모 카드와 자식 콘텐츠가 서로 다른 애니메이션을 받지 않게 한다.
    if (index === 4 || index === 5) {
      const linkedCards = index === 4
        ? ['[data-morph="sensor"]', '[data-morph="mirror"]', '[data-morph="computer"]']
        : ['[data-morph="vector"]', '[data-morph="matrix"]', '[data-morph="output"]'];
      linkedCards.forEach(selector => {
        const card = section.querySelector(selector);
        if (card) card.querySelectorAll("[data-morph]").forEach(child => child.removeAttribute("data-morph"));
      });
    }
    return section;
  }

  function updateControls() {
    counter.textContent = `${String(current + 1).padStart(2,"0")} / ${String(window.SLIDES.length).padStart(2,"0")}`;
    progress.style.width = `${((current + 1) / window.SLIDES.length) * 100}%`;
    prev.disabled = current === 0;
    next.disabled = current === window.SLIDES.length - 1;
  }

  // 5↔6페이지의 서로 다른 카드 이름을 공통 모핑 키로 정규화한다.
  // 2↔3페이지와 동일한 rectMap 및 WAAPI 모핑 엔진을 그대로 사용한다.
  function morphKey(el, slideIndex) {
    const key = el.dataset.morph;
    if (slideIndex === 4) return ({ sensor: "linked-card-1", mirror: "linked-card-2", computer: "linked-card-3" })[key] || key;
    if (slideIndex === 5) return ({ vector: "linked-card-1", matrix: "linked-card-2", output: "linked-card-3" })[key] || key;
    return key;
  }

  function rectMap(root, slideIndex) {
    const map = new Map();
    root.querySelectorAll("[data-morph]").forEach(el => {
      const key = morphKey(el, slideIndex);
      if (!map.has(key)) map.set(key, []);
      const style = getComputedStyle(el);
      map.get(key).push({ rect: el.getBoundingClientRect(), backgroundColor: style.backgroundColor, color: style.color, borderColor: style.borderColor, borderRadius: style.borderRadius, boxShadow: style.boxShadow, opacity: style.opacity });
    });
    return map;
  }

  function transitionTo(target) {
    if (busy || target < 0 || target >= window.SLIDES.length || target === current) return;
    busy = true;
    activeAnimations.forEach(a => a.cancel());
    activeAnimations = [];

    const oldSlide = layer.querySelector(".slide");
    const oldIndex = current;
    const oldRects = oldSlide ? rectMap(oldSlide, oldIndex) : new Map();
    const newSlide = makeSlide(target);
    newSlide.style.visibility = "hidden";
    layer.appendChild(newSlide);
    const newRects = rectMap(newSlide, target);

    // 5↔6페이지의 출발 카드를 숨겨 새 카드와 중복 렌더링되지 않게 한다.
    if ((oldIndex === 4 && target === 5) || (oldIndex === 5 && target === 4)) {
      const sourceKeys = oldIndex === 4 ? ["sensor", "mirror", "computer"] : ["vector", "matrix", "output"];
      sourceKeys.forEach(key => {
        const source = oldSlide && oldSlide.querySelector('[data-morph="' + key + '"]');
        if (source) source.style.visibility = "hidden";
      });
    }

    // 2→3페이지의 두 핵심 개념 카드는 같은 data-morph 키를 공유한다.
    // 새 카드가 이전 카드의 정확한 좌표에서 출발하므로 이전 카드의 중복 표시를 막는다.
    if (oldIndex === 1 && target === 2) {
      const oldKeyCard = oldSlide && oldSlide.querySelector('[data-morph="key"]');
      if (oldKeyCard) oldKeyCard.style.visibility = "hidden";
    }

    current = target;
    updateControls();

    if (reducedMotion) {
      if (oldSlide) oldSlide.remove();
      busy = false;
      return;
    }

    const direction = target > oldIndex ? 1 : -1;
    // 같은 data-morph 이름과 순번을 가진 개체끼리 실제 위치·크기·색·모서리를 보간한다.
    const seenKeys = new Map();
    const matchedNew = new Set();
    newSlide.querySelectorAll("[data-morph]").forEach(el => {
      const key = morphKey(el, target);
      const index = seenKeys.get(key) || 0;
      seenKeys.set(key, index + 1);
      const from = (oldRects.get(key) || [])[index];
      const to = (newRects.get(key) || [])[index];
      if (!from || !to) return;
      const a = from.rect, b = to.rect;
      const stageScale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
      const dx = (a.left - b.left) / stageScale;
      const dy = (a.top - b.top) / stageScale;
      const sx = Math.max(.35, Math.min(2.5, a.width / Math.max(1,b.width)));
      const sy = Math.max(.35, Math.min(2.5, a.height / Math.max(1,b.height)));
      const anim = el.animate([
        {transformOrigin:"top left",transform:"translate("+dx+"px,"+dy+"px) scale("+sx+","+sy+")",backgroundColor:from.backgroundColor,color:from.color,borderColor:from.borderColor,borderRadius:from.borderRadius,boxShadow:from.boxShadow,opacity:Math.max(.25,Number(from.opacity))},
        {transformOrigin:"top left",transform:"translate(0,0) scale(1,1)",backgroundColor:to.backgroundColor,color:to.color,borderColor:to.borderColor,borderRadius:to.borderRadius,boxShadow:to.boxShadow,opacity:1}
      ],{duration:DURATION,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
      el.classList.add("morphing");
      matchedNew.add(el);
      activeAnimations.push(anim);
      anim.onfinish=()=>el.classList.remove("morphing");
    });

    // 공통 개체가 없는 콘텐츠만 짧게 나타나고 사라지게 해 전체 페이지 페이드와 구분한다.
    if (oldSlide) {
      oldSlide.querySelectorAll(":scope > *").forEach(el => {
        if (el.matches("[data-morph]")) return;

        // 5↔6페이지에서는 출발 카드의 부모 그리드도 별도 이동하지 않도록 한다.
        if (
          (oldIndex === 4 || oldIndex === 5) &&
          el.querySelector('[data-morph="sensor"], [data-morph="mirror"], [data-morph="computer"], [data-morph="vector"], [data-morph="matrix"], [data-morph="output"]')
        ) return;

        const anim=el.animate(
          [{opacity:1,transform:"translateY(0)"},{opacity:0,transform:`translateY(${-direction*10}px)`}],
          {duration:Math.round(DURATION*.58),easing:"ease-in",fill:"forwards"}
        );
        activeAnimations.push(anim);
      });
      oldSlide.querySelectorAll("[data-morph]").forEach(el => {
        if (el.style.visibility === "hidden") return;
        const anim=el.animate([{opacity:1},{opacity:0}],{duration:Math.round(DURATION*.5),fill:"forwards"});
        activeAnimations.push(anim);
      });
    }
    newSlide.querySelectorAll(":scope > *").forEach(el => {
      if (el.matches("[data-morph]")) return;

      // 5↔6페이지에서는 연결 카드의 부모 그리드가 별도 이동하지 않도록 한다.
      if (
        (target === 4 || target === 5) &&
        el.querySelector('[data-morph="sensor"], [data-morph="mirror"], [data-morph="computer"], [data-morph="vector"], [data-morph="matrix"], [data-morph="output"]')
      ) return;

      el.animate(
        [{opacity:0,transform:`translateY(${direction*12}px)`},{opacity:1,transform:"translateY(0)"}],
        {duration:Math.round(DURATION*.72),delay:50,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"}
      );
    });
    newSlide.querySelectorAll("[data-morph]").forEach(el => {
      if (matchedNew.has(el)) return;
      el.animate([{opacity:0,transform:`translateY(${direction*14}px) scale(.97)`},{opacity:1,transform:"translateY(0) scale(1)"}],
        {duration:Math.round(DURATION*.7),delay:60,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
    });

    // 애니메이션을 모두 등록한 뒤 다음 페인트 직전에 새 슬라이드를 노출해 첫 프레임 점프를 막는다.
    requestAnimationFrame(() => {
      if (newSlide.isConnected) newSlide.style.visibility = "visible";
    });

    window.setTimeout(() => {
      if (oldSlide && oldSlide.isConnected) oldSlide.remove();
      newSlide.querySelectorAll("[data-morph]").forEach(el => {
        el.style.removeProperty("transform");
        el.style.removeProperty("opacity");
      });
      busy = false;
      activeAnimations = [];
    }, DURATION + 70);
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