(() => {
  "use strict";
  const stage=document.getElementById("stage");
  const layer=document.getElementById("slide-layer");
  const counter=document.getElementById("counter");
  const progress=document.getElementById("progress");
  const prev=document.getElementById("prev");
  const next=document.getElementById("next");
  const fullscreen=document.getElementById("fullscreen");
  const motionQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  const DURATION=780;
  const EASING="cubic-bezier(.22,1,.36,1)";
  let current=0,busy=false,pointerStart=null,activeAnimations=[],transitionToken=0;

  function resizeStage(){
    const scale=Math.min(window.innerWidth/1920,window.innerHeight/1080);
    stage.style.transform="translate(-50%,-50%) scale("+scale+")";
  }
  function makeSlide(index){
    const data=window.SLIDES[index],section=document.createElement("section");
    section.className="slide"+(data.type==="cover"?" cover":"");
    section.dataset.index=String(index);
    section.setAttribute("aria-label","페이지 "+(index+1));
    section.innerHTML=data.type==="cover"?data.html:
      '<header class="slide-heading"><div><div class="kicker">'+(data.kicker||"")+'</div><h2>'+(data.title||"")+'</h2></div><span class="tag">'+String(index+1).padStart(2,"0")+' / 12</span></header>'+data.html;
    return section;
  }

  // 관계는 의미가 확인된 객체만 지정한다. 같은 이름의 범용 요소(key)는 연결하지 않는다.
  const GRAPH={
    "0-1":[{type:"pair",from:"hero",to:"main-card"}],
    "1-2":[{type:"pair",from:"main-card",to:"definition"},{type:"pair",from:"image-area",to:"loop"}],
    "2-3":[{type:"pair",from:"flow",to:"steps"},{type:"pair",from:"loop",to:"loop"}],
    "3-4":[
      {type:"map",pairs:[["step-measure","sensor"],["step-analysis","computer"],["step-deform","mirror"],["step-correct","mirror"],["step-repeat","sensor"]]}
    ],
    "4-5":[{type:"pair",from:"sensor",to:"vector"},{type:"pair",from:"computer",to:"matrix"},{type:"pair",from:"mirror",to:"output"}],
    "5-6":[{type:"merge",from:["vector","matrix","output"],to:"calculation"}],
    "6-7":[{type:"split",from:"result",to:["astronomy","medicine"]}],
    "7-8":[{type:"pair",from:"astronomy",to:"laser"},{type:"pair",from:"medicine",to:"ultraair"}],
    "8-9":[{type:"pair",from:"laser",to:"limits"},{type:"pair",from:"ultraair",to:"future"}],
    "9-10":[{type:"map",pairs:[["limits","physics"],["limits","math"],["future","technology"]]}],
    "10-11":[{type:"pair",from:"conclusion",to:"references"}]
  };

  function collect(root){
    const candidates=[...root.querySelectorAll("[data-morph], .slide-heading")];
    return candidates.filter(el=>{
      const hasNamedChild=[...el.querySelectorAll("[data-morph]")].some(child=>child.dataset.morph&&child.dataset.morph!=="key");
      if(hasNamedChild)return false;
      let parent=el.parentElement;
      while(parent&&parent!==root){
        if(parent.hasAttribute("data-morph")&&parent.dataset.morph!=="key"){
          const parentHasNamedChild=[...parent.querySelectorAll("[data-morph]")].some(child=>child.dataset.morph&&child.dataset.morph!=="key");
          if(!parentHasNamedChild)return false;
        }
        parent=parent.parentElement;
      }
      return true;
    }).map((el,index)=>{
      const rawKey=el.dataset.morph||"";
      const key=el.classList.contains("slide-heading")?"__heading":
        rawKey==="key"?"__decor-"+index:rawKey;
      return {key,el,rect:el.getBoundingClientRect(),style:getComputedStyle(el)};
    });
  }

  function stageRect(rect,scale,base){
    return {left:(rect.left-base.left)/scale,top:(rect.top-base.top)/scale,width:rect.width/scale,height:rect.height/scale};
  }
  function mapByKey(nodes){const map=new Map();nodes.forEach(n=>map.set(n.key,n));return map;}
  function stripIds(node){
    if(node.removeAttribute)node.removeAttribute("id");
    node.querySelectorAll&&node.querySelectorAll("[id]").forEach(el=>el.removeAttribute("id"));
  }
  function copyRootStyle(clone,computed){
    const props=["backgroundColor","color","borderTopWidth","borderRightWidth","borderBottomWidth","borderLeftWidth",
      "borderTopStyle","borderRightStyle","borderBottomStyle","borderLeftStyle","borderTopColor","borderRightColor",
      "borderBottomColor","borderLeftColor","borderRadius","boxShadow","paddingTop","paddingRight","paddingBottom",
      "paddingLeft","display","alignItems","justifyContent","flexDirection","gap","fontFamily","fontSize","fontWeight",
      "lineHeight","textAlign","overflow","backdropFilter"];
    props.forEach(prop=>{try{clone.style[prop]=computed[prop];}catch(_){}});
  }
  function createOverlay(){
    const overlay=document.createElement("div");
    overlay.className="morph-overlay";
    Object.assign(overlay.style,{position:"absolute",inset:"0",zIndex:"12",pointerEvents:"none",overflow:"hidden"});
    stage.appendChild(overlay);
    return overlay;
  }
  function makeVisual(source,overlay,base,scale,clip){
    const clone=source.el.cloneNode(true);
    stripIds(clone);
    copyRootStyle(clone,source.style);
    const p=stageRect(source.rect,scale,base);
    Object.assign(clone.style,{position:"absolute",boxSizing:"border-box",margin:"0",left:p.left+"px",top:p.top+"px",
      width:p.width+"px",height:p.height+"px",minWidth:"0",minHeight:"0",maxWidth:"none",maxHeight:"none",
      transform:"none",opacity:"1",zIndex:"1",pointerEvents:"none",willChange:"left,top,width,height,border-radius",
      transformOrigin:"top left"});
    clone.setAttribute("aria-hidden","true");
    if(clip)clone.style.clipPath=clip;
    overlay.appendChild(clone);
    return clone;
  }
  function animateVisual(clone,start,end,styleEnd,options={}){
    const frames=[
      {left:start.left+"px",top:start.top+"px",width:start.width+"px",height:start.height+"px",
       borderRadius:getComputedStyle(clone).borderRadius,backgroundColor:getComputedStyle(clone).backgroundColor,
       boxShadow:getComputedStyle(clone).boxShadow,offset:0},
      {left:end.left+"px",top:end.top+"px",width:end.width+"px",height:end.height+"px",
       borderRadius:styleEnd.borderRadius,backgroundColor:styleEnd.backgroundColor,boxShadow:styleEnd.boxShadow,
       offset:1}
    ];
    if(options.exit)frames[1].opacity=0;
    const animation=clone.animate(frames,{duration:options.duration||DURATION,delay:options.delay||0,
      easing:options.easing||EASING,fill:"forwards"});
    activeAnimations.push(animation);
    return animation;
  }
  function hideSlide(slide){if(slide)slide.style.visibility="hidden";}
  function revealSlide(slide){if(slide)slide.style.visibility="visible";}
  function updateControls(){
    counter.textContent=String(current+1).padStart(2,"0")+" / "+String(window.SLIDES.length).padStart(2,"0");
    progress.style.width=((current+1)/window.SLIDES.length*100)+"%";
    prev.disabled=current===0;next.disabled=current===window.SLIDES.length-1;
  }

  function transitionTo(target){
    if(busy||target<0||target>=window.SLIDES.length||target===current)return;
    busy=true;
    const token=++transitionToken;
    activeAnimations.forEach(a=>{try{a.cancel();}catch(_){}});
    activeAnimations=[];
    const oldSlide=layer.querySelector(".slide");
    const oldIndex=current;
    const oldNodes=oldSlide?collect(oldSlide):[];
    const newSlide=makeSlide(target);
    newSlide.style.visibility="hidden";
    layer.appendChild(newSlide);
    // 다음 화면은 레이아웃만 계산하고 시각적으로는 노출하지 않는다.
    const newNodes=collect(newSlide);
    const scale=Math.min(window.innerWidth/1920,window.innerHeight/1080);
    const base=stage.getBoundingClientRect();
    const overlay=createOverlay();
    current=target;updateControls();

    if(motionQuery.matches){
      overlay.remove();if(oldSlide)oldSlide.remove();revealSlide(newSlide);busy=false;return;
    }

    const oldMap=mapByKey(oldNodes),newMap=mapByKey(newNodes);
    const usedOld=new Set(),usedNew=new Set();
    const oldVisuals=new Map(),newVisuals=new Map();
    oldNodes.forEach(n=>oldVisuals.set(n.key,stageRect(n.rect,scale,base)));
    newNodes.forEach(n=>newVisuals.set(n.key,stageRect(n.rect,scale,base)));
    hideSlide(oldSlide);

    function pair(fromKey,toKey){
      const source=oldMap.get(fromKey),dest=newMap.get(toKey);
      if(!source||!dest||usedOld.has(fromKey)||usedNew.has(toKey))return;
      usedOld.add(fromKey);usedNew.add(toKey);
      const start=oldVisuals.get(fromKey),end=newVisuals.get(toKey);
      const clone=makeVisual(source,overlay,base,scale);
      animateVisual(clone,start,end,dest.style);
    }
    function merge(fromKeys,toKey){
      const dest=newMap.get(toKey);
      const sources=fromKeys.map(k=>oldMap.get(k)).filter(n=>n&&!usedOld.has(n.key));
      if(!dest||!sources.length||usedNew.has(toKey))return;
      usedNew.add(toKey);
      const end=newVisuals.get(toKey),segment=end.width/sources.length;
      sources.forEach((source,i)=>{
        usedOld.add(source.key);
        const start=oldVisuals.get(source.key);
        const targetRect={left:end.left+i*segment,top:end.top,width:segment,height:end.height};
        const radius=i===0?"24px 0 0 24px":i===sources.length-1?"0 24px 24px 0":"0";
        const clone=makeVisual(source,overlay,base,scale);
        clone.style.overflow="hidden";
        animateVisual(clone,start,targetRect,{borderRadius:radius,backgroundColor:dest.style.backgroundColor,
          boxShadow:dest.style.boxShadow});
      });
    }
    function split(fromKey,toKeys){
      const source=oldMap.get(fromKey);
      const destinations=toKeys.map(k=>newMap.get(k)).filter(n=>n&&!usedNew.has(n.key));
      if(!source||!destinations.length||usedOld.has(fromKey))return;
      usedOld.add(fromKey);
      const start=oldVisuals.get(fromKey);
      destinations.forEach((dest,i)=>{
        usedNew.add(dest.key);
        const end=newVisuals.get(dest.key);
        // 복제본마다 원본의 서로 다른 세로 구간을 담당시켜 실제 분할처럼 보이게 한다.
        const count=destinations.length,leftPct=i/count*100,rightPct=100-(i+1)/count*100;
        const clip="inset(0 "+rightPct+"% 0 "+leftPct+"% round 24px)";
        const clone=makeVisual(source,overlay,base,scale,clip);
        animateVisual(clone,start,end,dest.style);
      });
    }
    function mapped(pairs){
      const groups=new Map();
      pairs.forEach(([from,to])=>{if(!groups.has(to))groups.set(to,[]);groups.get(to).push(from);});
      groups.forEach((sources,to)=>{
        if(sources.length>1)merge(sources,to);else pair(sources[0],to);
      });
    }

    (GRAPH[oldIndex+"-"+target]||[]).forEach(rule=>{
      if(rule.type==="pair")pair(rule.from,rule.to);
      else if(rule.type==="merge")merge(rule.from,rule.to);
      else if(rule.type==="split")split(rule.from,rule.to);
      else if(rule.type==="map")mapped(rule.pairs);
    });

    // 명시적 연결이 없는 동일 ID만 1:1 이동한다. 텍스트 유사도 추측 매칭은 사용하지 않는다.
    oldNodes.forEach(source=>{
      if(usedOld.has(source.key))return;
      if(newMap.has(source.key)&&!usedNew.has(source.key))pair(source.key,source.key);
    });

    // 대응이 없는 기존 객체도 복제 시각물을 통해 퇴장시켜 실제 화면과 겹치지 않게 한다.
    oldNodes.forEach(source=>{
      if(usedOld.has(source.key))return;
      usedOld.add(source.key);
      const start=oldVisuals.get(source.key),clone=makeVisual(source,overlay,base,scale);
      const end={left:start.left+(target>oldIndex?-22:22),top:start.top-8,width:start.width,height:start.height};
      animateVisual(clone,start,end,{borderRadius:source.style.borderRadius,backgroundColor:source.style.backgroundColor,
        boxShadow:source.style.boxShadow},{exit:true,duration:Math.round(DURATION*.72)});
    });
    // 새 객체는 목적지 위치에 놓인 실제 콘텐츠 복제본으로 등장한다.
    newNodes.forEach(dest=>{
      if(usedNew.has(dest.key))return;
      usedNew.add(dest.key);
      const end=newVisuals.get(dest.key),clone=makeVisual(dest,overlay,base,scale);
      clone.style.opacity="0";
      const anim=clone.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:Math.round(DURATION*.72),easing:EASING,fill:"forwards"});
      activeAnimations.push(anim);
    });

    // 한 타임라인에서 끝난 뒤에만 새 슬라이드를 노출한다.
    const finished=activeAnimations.map(a=>a.finished.catch(()=>null));
    Promise.all(finished).then(()=>{
      if(token!==transitionToken)return;
      overlay.remove();
      if(oldSlide&&oldSlide.isConnected)oldSlide.remove();
      revealSlide(newSlide);
      activeAnimations=[];busy=false;
    });
  }

  function nextSlide(){transitionTo(current+1);}
  function previousSlide(){transitionTo(current-1);}
  prev.addEventListener("click",previousSlide);
  next.addEventListener("click",nextSlide);
  fullscreen.addEventListener("click",async()=>{
    try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}
    catch(_){}
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="ArrowRight"||event.key==="PageDown"||event.key===" "){event.preventDefault();nextSlide();}
    else if(event.key==="ArrowLeft"||event.key==="PageUp"){event.preventDefault();previousSlide();}
    else if(event.key==="Home"){event.preventDefault();transitionTo(0);}
    else if(event.key==="End"){event.preventDefault();transitionTo(window.SLIDES.length-1);}
    else if(event.key.toLowerCase()==="f")fullscreen.click();
  });
  stage.addEventListener("pointerdown",event=>{
    if(event.target.closest("button,a"))return;
    pointerStart={x:event.clientX,y:event.clientY,id:event.pointerId};
  });
  stage.addEventListener("pointerup",event=>{
    if(!pointerStart||pointerStart.id!==event.pointerId)return;
    const dx=event.clientX-pointerStart.x,dy=event.clientY-pointerStart.y;pointerStart=null;
    if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5)return;
    if(dx<0)nextSlide();else previousSlide();
  });
  stage.addEventListener("pointercancel",()=>{pointerStart=null;});
  window.addEventListener("resize",resizeStage,{passive:true});
  window.addEventListener("orientationchange",resizeStage,{passive:true});
  motionQuery.addEventListener&&motionQuery.addEventListener("change",()=>{});
  resizeStage();layer.appendChild(makeSlide(0));updateControls();
})();