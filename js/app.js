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

  // 명시적 연결을 우선하고, 병합·분할은 해당 페이지 전환에서만 실행한다.
  const MORPH_GRAPH = {
    "3-4": [{ type:"split", from:["steps"], to:["sensor","mirror","computer"] }],
    "5-6": [{ type:"merge", from:["vector","matrix","output"], to:["calculation"] }],
    "6-7": [{ type:"split", from:["result"], to:["astronomy","medicine"] }]
  };

  const MORPH_SELECTORS = [
    ".slide-heading", ".card", ".mini-card", ".placeholder", ".callout",
    ".process-item", ".step-card", ".reference", ".result-card", ".diagram",
    ".matrix-expression", ".matrix-product", ".equation", ".lead", ".presenter",
    ".eyebrow", ".tag"
  ];

  function morphNodes(root) {
    const candidates = [...root.querySelectorAll("[data-morph]," + MORPH_SELECTORS.join(","))];
    const candidateSet = new Set(candidates);
    return candidates.filter(el => {
      if (el.hasAttribute("data-morph")) return true;
      let parent = el.parentElement;
      while (parent && parent !== root) {
        if (parent.hasAttribute("data-morph") || candidateSet.has(parent)) return false;
        parent = parent.parentElement;
      }
      return true;
    }).map(el => {
      const style = getComputedStyle(el);
      const text = ((el.innerText || el.textContent || "") + " " +
        [...el.querySelectorAll("img")].map(img => img.alt || "").join(" ")).toLowerCase().replace(/\s+/g," ").trim().slice(0,700);
      return {
        el,
        key: el.dataset.morph || "",
        signature: text,
        rect: el.getBoundingClientRect(),
        style: {
          backgroundColor:style.backgroundColor, color:style.color,
          borderColor:style.borderColor, borderRadius:style.borderRadius,
          boxShadow:style.boxShadow, opacity:style.opacity,
          borderWidth:style.borderWidth, borderStyle:style.borderStyle
        }
      };
    });
  }

  function similarity(a,b) {
    const tokens = value => {
      const words = value.match(/[\p{L}\p{N}]+/gu) || [];
      const result = new Set(words.filter(word => word.length > 1));
      words.forEach(word => {
        if (/^[가-힣]+$/.test(word) && word.length > 2) {
          for (let i=0;i<word.length-1;i++) result.add(word.slice(i,i+2));
        }
      });
      return result;
    };
    const left=tokens(a), right=tokens(b);
    if (!left.size || !right.size) return 0;
    let common=0;
    left.forEach(token=>{if(right.has(token)) common++;});
    return (2*common)/(left.size+right.size);
  }

  function stagePoint(rect, stageRect, scale) {
    return {x:(rect.left-stageRect.left)/scale,y:(rect.top-stageRect.top)/scale,
      width:rect.width/scale,height:rect.height/scale};
  }

  function animateElement(node, from, to, scale) {
    const a=from.rect,b=to.rect;
    const dx=(a.left-b.left)/scale,dy=(a.top-b.top)/scale;
    const sx=Math.max(.25,Math.min(4,a.width/Math.max(1,b.width)));
    const sy=Math.max(.25,Math.min(4,a.height/Math.max(1,b.height)));
    node.el.classList.add("morphing");
    const anim=node.el.animate([
      {transformOrigin:"top left",transform:"translate("+dx+"px,"+dy+"px) scale("+sx+","+sy+")",
        backgroundColor:from.style.backgroundColor,color:from.style.color,borderColor:from.style.borderColor,
        borderRadius:from.style.borderRadius,boxShadow:from.style.boxShadow,opacity:Math.max(.2,Number(from.style.opacity)||1)},
      {transformOrigin:"top left",transform:"translate(0,0) scale(1,1)",
        backgroundColor:to.style.backgroundColor,color:to.style.color,borderColor:to.style.borderColor,
        borderRadius:to.style.borderRadius,boxShadow:to.style.boxShadow,opacity:1}
    ],{duration:DURATION,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
    activeAnimations.push(anim);
    anim.onfinish=()=>{node.el.classList.remove("morphing");anim.cancel();};
  }

  function animateGhost(from,to,stageRect,scale) {
    const start=stagePoint(from.rect,stageRect,scale),end=stagePoint(to.rect,stageRect,scale);
    const ghost=document.createElement("div");
    ghost.className="morph-ghost";
    Object.assign(ghost.style,{
      position:"absolute",left:start.x+"px",top:start.y+"px",width:start.width+"px",height:start.height+"px",
      boxSizing:"border-box",pointerEvents:"none",zIndex:"50",
      background:from.style.backgroundColor==="rgba(0, 0, 0, 0)"?"rgba(255,255,255,.55)":from.style.backgroundColor,
      border:from.style.borderWidth+" "+from.style.borderStyle+" "+from.style.borderColor,
      borderRadius:from.style.borderRadius,boxShadow:from.style.boxShadow,opacity:".78",
      transformOrigin:"top left",willChange:"transform,opacity"
    });
    layer.appendChild(ghost);
    const dx=end.x-start.x,dy=end.y-start.y;
    const sx=end.width/Math.max(1,start.width),sy=end.height/Math.max(1,start.height);
    const anim=ghost.animate([
      {transform:"translate(0,0) scale(1,1)",opacity:.78},
      {transform:"translate("+dx+"px,"+dy+"px) scale("+sx+","+sy+")",opacity:0}
    ],{duration:DURATION,easing:"cubic-bezier(.22,1,.36,1)",fill:"forwards"});
    activeAnimations.push(anim);
    anim.onfinish=()=>{ghost.remove();anim.cancel();};
  }

  function updateControls() {
    counter.textContent = `${String(current + 1).padStart(2,"0")} / ${String(window.SLIDES.length).padStart(2,"0")}`;
    progress.style.width = `${((current + 1) / window.SLIDES.length) * 100}%`;
    prev.disabled = current === 0;
    next.disabled = current === window.SLIDES.length - 1;
  }

  function transitionTo(target) {
    if (busy || target < 0 || target >= window.SLIDES.length || target === current) return;
    busy=true;
    activeAnimations.forEach(animation=>animation.cancel());
    activeAnimations=[];

    const oldSlide=layer.querySelector(".slide");
    const oldNodes=oldSlide?morphNodes(oldSlide):[];
    const newSlide=makeSlide(target);
    newSlide.style.visibility="hidden";
    layer.appendChild(newSlide);
    const newNodes=morphNodes(newSlide);
    newSlide.style.visibility="visible";

    const oldIndex=current;
    current=target;
    updateControls();

    if (reducedMotion) {
      if(oldSlide) oldSlide.remove();
      busy=false;
      return;
    }

    const scale=Math.min(window.innerWidth/1920,window.innerHeight/1080);
    const stageRect=stage.getBoundingClientRect();
    const usedOld=new Set(),usedNew=new Set();
    const oldByKey=new Map(),newByKey=new Map();
    const genericKeys=new Set(["key"]);
    oldNodes.forEach(node=>{if(node.key&&!genericKeys.has(node.key))oldByKey.set(node.key,node);});
    newNodes.forEach(node=>{if(node.key&&!genericKeys.has(node.key))newByKey.set(node.key,node);});

    // 1) 명시적 병합·분할 관계: 텍스트는 겹치지 않게 목적지에서만 표시하고,
    //    카드의 시각적 외곽만 여러 방향으로 이동시킨다.
    const relations=MORPH_GRAPH[oldIndex+"-"+target]||[];
    relations.forEach(relation=>{
      const sources=relation.from.map(key=>oldByKey.get(key)).filter(Boolean);
      const destinations=relation.to.map(key=>newByKey.get(key)).filter(Boolean);
      if(!sources.length||!destinations.length)return;
      sources.forEach(source=>{
        usedOld.add(source);
        const exit=source.el.animate([{opacity:1},{opacity:0}],{
          duration:Math.round(DURATION*.62),delay:45,easing:"ease-in",fill:"both"
        });
        activeAnimations.push(exit);
      });
      destinations.forEach(destination=>usedNew.add(destination));
      if(relation.type==="merge"){
        destinations.forEach(destination=>{
          sources.forEach(source=>animateGhost(source,destination,stageRect,scale));
          const reveal=destination.el.animate([{opacity:0},{opacity:1}],{
            duration:Math.round(DURATION*.72),delay:Math.round(DURATION*.24),
            easing:"ease-out",fill:"both"
          });
          activeAnimations.push(reveal);
        });
      } else if(relation.type==="split"){
        sources.forEach(source=>{
          destinations.forEach(destination=>animateGhost(source,destination,stageRect,scale));
        });
        destinations.forEach(destination=>{
          const reveal=destination.el.animate([{opacity:0},{opacity:1}],{
            duration:Math.round(DURATION*.7),delay:Math.round(DURATION*.22),
            easing:"ease-out",fill:"both"
          });
          activeAnimations.push(reveal);
        });
      }
    });

    // 2) 동일한 명시적 ID는 의미가 확실한 1:1 대응으로 연결한다.
    oldNodes.forEach(source=>{
      if(usedOld.has(source)||!source.key)return;
      const destination=newByKey.get(source.key);
      if(!destination||usedNew.has(destination))return;
      animateElement(destination,source,destination,scale);
      usedOld.add(source);usedNew.add(destination);
    });

    // 3) 나머지는 텍스트·이미지 설명의 의미 유사도를 우선하고,
    //    비슷한 점수라면 화면상 가까운 객체를 선택한다. 인덱스끼리의 억지 매칭은 하지 않는다.
    const possible=[];
    oldNodes.forEach(source=>{
      if(usedOld.has(source))return;
      newNodes.forEach(destination=>{
        if(usedNew.has(destination))return;
        const semantic=similarity(source.signature,destination.signature);
        if(semantic<.13)return;
        const ax=source.rect.left+source.rect.width/2,ay=source.rect.top+source.rect.height/2;
        const bx=destination.rect.left+destination.rect.width/2,by=destination.rect.top+destination.rect.height/2;
        const distance=Math.hypot(ax-bx,ay-by);
        const proximity=1/(1+distance/900);
        const score=semantic*.9+proximity*.1;
        if(score>=.17)possible.push({source,destination,score});
      });
    });
    possible.sort((a,b)=>b.score-a.score);
    possible.forEach(pair=>{
      if(usedOld.has(pair.source)||usedNew.has(pair.destination))return;
      animateElement(pair.destination,pair.source,pair.destination,scale);
      usedOld.add(pair.source);usedNew.add(pair.destination);
    });

    // 대응 객체가 없는 요소는 짧게 퇴장·등장시킨다.
    oldNodes.forEach(node=>{
      if(usedOld.has(node))return;
      const anim=node.el.animate([{opacity:1},{opacity:0}],{
        duration:Math.round(DURATION*.52),easing:"ease-in",fill:"forwards"
      });
      activeAnimations.push(anim);
    });
    newNodes.forEach(node=>{
      if(usedNew.has(node))return;
      const anim=node.el.animate([
        {opacity:0,transform:"translateY("+(target>oldIndex?12:-12)+"px) scale(.98)"},
        {opacity:1,transform:"translateY(0) scale(1)"}
      ],{duration:Math.round(DURATION*.72),delay:55,easing:"cubic-bezier(.22,1,.36,1)",fill:"both"});
      activeAnimations.push(anim);
    });

    window.setTimeout(()=>{
      if(oldSlide&&oldSlide.isConnected)oldSlide.remove();
      activeAnimations.forEach(animation=>animation.cancel());
      activeAnimations=[];
      newNodes.forEach(node=>{
        node.el.classList.remove("morphing");
        node.el.style.removeProperty("transform");
        node.el.style.removeProperty("opacity");
      });
      layer.querySelectorAll(".morph-ghost").forEach(ghost=>ghost.remove());
      busy=false;
    },DURATION+90);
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