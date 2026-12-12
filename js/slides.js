/* 슬라이드 콘텐츠: 텍스트와 레이아웃을 이 파일에서 관리합니다. */
window.SLIDES = [
{type:"cover",html:`
  <div class="cover-card" data-morph="hero">
    <div class="eyebrow">MATHEMATICS · PHYSICS · AEROSPACE</div>
    <h1>빛의 왜곡을 보정하기 위한<br>행렬의 쓰임</h1>
    <p class="subtitle">적응 광학의 수학적 원리와 항공우주 분야의 활용</p>
    <div class="presenter">발표자 · 염지훈</div>
  </div>`},
{title:"망원경을 아무리 크게 만들어도 별이 흐릿하게 보이는 이유",kicker:"01 · 문제의 발견",html:`
  <div class="grid image-split">
    <article class="card" data-morph="main-card">
      <h3>별빛은 지구 대기를 통과한다</h3>
      <ul class="bullet-list">
        <li>우주에서 출발한 별빛은 지구 대기를 통과한다.</li>
        <li>대기는 온도와 밀도가 서로 다른 공기층이 끊임없이 움직이는 상태이다.</li>
        <li>빛이 대기를 통과하면서 굴절률이 달라지고 파면이 왜곡된다.</li>
        <li>그 결과 별의 상이 흔들리거나 흐릿하게 관측된다.</li>
      </ul>
      <div class="callout" style="margin-top:24px" data-morph="key">망원경의 크기만으로는 대기에서 발생하는 빛의 왜곡을 해결할 수 없다.</div>
    </article>
    <figure class="placeholder atmosphere-figure" data-morph="image-area"><img src="assets/atmosphere.webp" alt="별빛이 지구 대기를 통과하며 난류로 인해 경로가 흔들리는 모습"><figcaption>대기 난류로 별빛의 경로와 파면이 불규칙하게 변한다.</figcaption></figure>
  </div>`},
{title:"적응 광학이란?",kicker:"02 · 해결 기술",html:`
  <div class="card pink" data-morph="definition"><div class="number">ADAPTIVE OPTICS · AO</div><p class="lead">빛의 왜곡을 실시간으로 측정하고 광학 장치를 조절하여 보정하는 기술</p></div>
  <div class="flow-row" data-morph="flow">
    <div class="card step-card"><div class="step-no">01</div><strong>빛의 왜곡 측정</strong><span>파면 센서</span></div><div class="flow-arrow">→</div>
    <div class="card step-card"><div class="step-no">02</div><strong>보정값 계산</strong><span>제어 컴퓨터</span></div><div class="flow-arrow">→</div>
    <div class="card step-card"><div class="step-no">03</div><strong>변형 거울 조절</strong><span>액추에이터</span></div><div class="flow-arrow">→</div>
    <div class="card step-card"><div class="step-no">04</div><strong>영상 획득</strong><span>선명도 향상</span></div>
  </div>
  <div class="callout" data-morph="key">핵심 개념 · 빛의 왜곡을 반대 방향으로 보정하여 영상의 선명도를 높인다.</div>`},
{title:"적응 광학의 작동 과정",kicker:"03 · 폐루프 제어",html:`
  <div class="grid two">
    <div class="process-list" data-morph="steps">
      <div class="process-item"><b>①</b><span><strong>파면 측정</strong> · 파면 센서가 들어오는 빛의 왜곡 정도를 측정한다.</span></div>
      <div class="process-item"><b>②</b><span><strong>데이터 분석</strong> · 컴퓨터가 센서 데이터를 분석하고 보정값을 계산한다.</span></div>
      <div class="process-item"><b>③</b><span><strong>거울 변형</strong> · 액추에이터가 변형 거울의 표면을 미세하게 조절한다.</span></div>
      <div class="process-item"><b>④</b><span><strong>왜곡 보정</strong> · 반사된 빛의 파면을 원래 형태에 가깝게 만든다.</span></div>
      <div class="process-item"><b>⑤</b><span><strong>반복</strong> · 남아 있는 왜곡을 다시 측정하고 보정한다.</span></div>
    </div>
    <div class="card blue" data-morph="loop">
      <div class="number">CLOSED-LOOP CONTROL</div>
      <h3>측정 → 계산 → 보정 → 재측정</h3>
      <figure class="ao-process-figure">
        <img src="assets/Adaptive-Optics.png" alt="적응 광학의 작동 과정: 파면 센서, 제어 시스템, 변형 거울, 빔 스플리터와 과학 카메라의 광 경로">
        <figcaption>파면 센서가 왜곡을 측정하고, 제어 시스템이 변형 거울을 조절해 빛을 보정한다.</figcaption>
      </figure>
    </div>
  </div>`},
{title:"적응 광학의 핵심 장치",kicker:"04 · 시스템 구성",html:`
  <div class="grid three">
    <article class="card" data-morph="sensor"><div class="number">01 · MEASUREMENT</div><div class="placeholder" style="min-height:220px"><div class="placeholder-icon">▦</div><strong>샥-하트만 파면 센서</strong><span>렌즈 배열로 빛의 부분별 기울기를 측정</span></div><h3 style="margin-top:20px">파면 센서</h3><ul class="bullet-list"><li>작은 렌즈들이 배열된 장치</li><li>빛을 여러 부분으로 나누어 기울기 측정</li><li>파면의 왜곡 정도 추정</li></ul></article>
    <article class="card pink" data-morph="mirror"><div class="number">02 · CORRECTION</div><div class="placeholder" style="min-height:220px"><div class="placeholder-icon">⌁</div><strong>변형 거울</strong><span>액추에이터가 거울 표면을 미세 조절</span></div><h3 style="margin-top:20px">변형 거울</h3><ul class="bullet-list"><li>거울 뒤쪽에 여러 액추에이터 설치</li><li>컴퓨터 명령에 따라 표면 변형</li><li>빛의 파면 왜곡 보정</li></ul></article>
    <article class="card blue" data-morph="computer"><div class="number">03 · COMPUTATION</div><div class="placeholder" style="min-height:220px"><div class="placeholder-icon">▤</div><strong>실시간 제어 컴퓨터</strong><span>센서 데이터 분석 및 제어 명령 계산</span></div><h3 style="margin-top:20px">제어 컴퓨터</h3><ul class="bullet-list"><li>센서 데이터 분석</li><li>행렬 연산 수행</li><li>거울의 작동 명령 산출</li></ul></article>
  </div>
  <div class="callout" data-morph="key">센서는 측정하고, 컴퓨터는 계산하고, 거울은 보정한다.</div>`},
{title:"행렬은 왜 필요할까?",kicker:"05 · 수학적 모델",html:`
  <div class="card soft" data-morph="assumption"><strong>가정</strong> · 센서 2개가 왜곡을 측정하고, 거울의 액추에이터 2개가 빛의 왜곡을 보정한다.</div>
  <div class="grid three">
    <div class="card matrix-card" data-morph="vector"><div class="matrix-label">① 센서 측정값</div><div class="matrix-expression"><span class="math-symbol">S =</span><span class="matrix column-matrix" aria-label="2행 1열 행렬"><span>2</span><span>−1</span></span></div><span class="tag">측정 벡터</span></div>
    <div class="card matrix-card pink" data-morph="matrix"><div class="matrix-label">② 제어 행렬</div><div class="matrix-expression"><span class="math-symbol">C =</span><span class="matrix" aria-label="2행 2열 행렬"><span>1</span><span>0.5</span><span>−0.5</span><span>1</span></span></div><span class="tag">관계 표현</span></div>
    <div class="card matrix-card blue" data-morph="output"><div class="matrix-label">③ 제어 명령</div><div class="equation">U = −CS</div><span class="tag">액추에이터 입력</span></div>
  </div>
  <div class="callout" data-morph="key">행렬은 여러 변수 사이의 관계를 체계적으로 표현하고, 각 거울 작동 장치에 필요한 명령값을 계산하는 도구이다.</div>`},
{title:"행렬 곱셈으로 왜곡 보정하기",kicker:"06 · 계산 과정",html:`
  <div class="grid two">
    <div class="card matrix-card" data-morph="calculation">
      <div class="matrix-label">보정 명령 계산</div>
      <div class="equation">U = −CS</div>
      <div class="matrix-product" aria-label="2행 2열 행렬과 2행 1열 행렬의 곱"><span class="math-symbol">= −</span><span class="matrix" aria-label="2행 2열 행렬"><span>1</span><span>0.5</span><span>−0.5</span><span>1</span></span><span class="math-symbol">×</span><span class="matrix column-matrix" aria-label="2행 1열 행렬"><span>2</span><span>−1</span></span></div>
      <div class="callout" style="width:100%;text-align:left">첫 번째 성분<br>1 × 2 + 0.5 × (−1) = 1.5<br><br>두 번째 성분<br>−0.5 × 2 + 1 × (−1) = −2</div>
    </div>
    <div class="card" data-morph="result">
      <div class="number">FINAL RESULT</div><h3>계산 결과</h3>
      <div class="result-card"><div class="matrix-expression"><span class="math-symbol">U =</span><span class="matrix column-matrix" aria-label="2행 1열 행렬"><span>−1.5</span><span>2</span></span></div><p>최종 보정 명령</p></div>
      <div class="mini-card" style="margin-top:18px"><h3>액추에이터 작동값</h3><p>첫 번째 액추에이터: <strong>−1.5</strong></p><p>두 번째 액추에이터: <strong>+2</strong></p></div>
      <p class="footer-note" style="margin-top:18px">※ 위 수치는 행렬의 활용 원리를 설명하기 위한 가상의 예시이다.</p>
    </div>
  </div>
  <div class="callout" data-morph="key">행렬 곱셈으로 여러 센서의 측정값을 거울의 작동 명령으로 변환할 수 있다.</div>`},
{title:"적응 광학의 실제 활용",kicker:"07 · 응용 분야",html:`
  <div class="grid two">
    <article class="card" data-morph="astronomy"><div class="placeholder"><div class="placeholder-icon">✦</div><strong>천문 관측 이미지 영역</strong><span>망원경 · 별 · 은하</span></div><h3 style="margin-top:20px">① 천문학</h3><ul class="bullet-list"><li>대기 난류로 인한 별빛의 왜곡 보정</li><li>별과 은하의 고해상도 관측</li><li>외계행성 주변 천체 관측</li></ul></article>
    <article class="card blue" data-morph="medicine"><div class="placeholder"><div class="placeholder-icon">◉</div><strong>망막 관찰 이미지 영역</strong><span>망막 · 광수용체 · 미세혈관</span></div><h3 style="margin-top:20px">② 의학</h3><ul class="bullet-list"><li>눈에서 발생하는 광학적 왜곡 보정</li><li>망막의 광수용체와 미세혈관 관찰</li><li>망막 질환 연구</li></ul></article>
  </div>
  <div class="callout" data-morph="key">공통점 · 광학적 왜곡을 측정하고 보정하여 영상의 품질을 높인다.</div>`},
{title:"항공우주 분야 — 항공기와 위성의 레이저 통신",kicker:"08 · 항공우주 응용",html:`
  <div class="grid image-split">
    <div class="card" data-morph="laser">
      <div class="number">ULTRA-HIGH-SPEED OPTICAL LINK</div><h3>레이저 통신이란?</h3>
      <ul class="bullet-list"><li>레이저를 이용하여 데이터를 전송하는 광통신 기술</li><li>높은 데이터 전송률을 기대할 수 있음</li><li>정밀한 레이저 조준이 필요함</li></ul>
      <h3 style="margin-top:22px">발생하는 문제</h3>
      <ul class="bullet-list"><li>항공기의 진동과 자세 변화</li><li>대기 난류에 의한 파면 왜곡</li><li>레이저 방향의 오차</li></ul>
    </div>
    <div class="card blue" data-morph="ultraair">
      <div class="number">RESEARCH CASE · ULTRAIR</div>
      <div class="placeholder" style="min-height:230px"><div class="placeholder-icon">✈　↗　🛰</div><strong>항공기–위성 레이저 링크</strong><span>관련 프로젝트 이미지 삽입 영역</span></div>
      <h3 style="margin-top:18px">실제 연구 사례</h3>
      <p>ESA, Airbus, TNO 등이 참여한 항공기와 정지궤도 위성 사이의 레이저 통신 개발 프로젝트.</p>
      <p class="small" style="margin-top:10px">발표 자료에 기재한 2025년 비행시험 및 시연 내용은 참고문헌 원문 확인 후 최종 확정.</p>
    </div>
  </div>
  <div class="grid two" style="flex:none;height:185px">
    <div class="mini-card"><h3>정밀 추적 및 자세 제어</h3><p>항공기의 움직임으로 발생하는 레이저 방향 오차 보정</p></div>
    <div class="mini-card"><h3>적응 광학</h3><p>대기 난류 등으로 발생하는 레이저 파면 왜곡 보정</p></div>
  </div>
  <div class="callout" data-morph="key">행렬 연산은 센서 측정값을 광학 장치의 제어 명령으로 변환하여 레이저 통신 안정성 향상에 기여할 수 있다.</div>`},
{title:"적응 광학의 한계와 발전 가능성",kicker:"09 · 기술의 미래",html:`
  <div class="grid two">
    <div class="card" data-morph="limits"><div class="number">LIMITATIONS</div><h3>① 기술적 한계</h3>
      <div class="process-list">
        <div class="process-item"><b>01</b><span><strong>빠른 계산 필요</strong><br>대기 상태가 계속 변하므로 실시간 측정과 보정이 필요하다.</span></div>
        <div class="process-item"><b>02</b><span><strong>높은 제작 비용</strong><br>정밀 센서, 변형 거울, 고성능 컴퓨터가 필요하다.</span></div>
        <div class="process-item"><b>03</b><span><strong>제한된 보정 영역</strong><br>일반적인 적응 광학은 넓은 영역을 동시에 보정하기 어렵다.</span></div>
      </div>
    </div>
    <div class="card blue" data-morph="future"><div class="number">POSSIBILITIES</div><h3>② 발전 가능성</h3>
      <div class="mini-card"><h3>다중 공액 적응 광학 (MCAO)</h3><p>여러 개의 변형 거울을 이용하여 넓은 영역의 대기 왜곡 보정</p></div>
      <div class="mini-card" style="margin-top:18px"><h3>우주 망원경용 변형 거울</h3><p>광학 장치 자체의 미세한 오차 보정 및 외계행성 직접 관측 기술 발전</p></div>
    </div>
  </div>
  <div class="callout" data-morph="key">더 많은 측정값을 정밀하게 처리하고 제어하는 기술이 중요해지고 있다.</div>`},
{title:"탐구 결과 및 결론",kicker:"10 · 탐구 정리",html:`
  <div class="grid three">
    <div class="card soft" data-morph="physics"><div class="number">01 · PHYSICS</div><h3>물리학</h3><p>대기 난류는 빛의 파면을 왜곡하여 영상의 품질을 떨어뜨린다.</p></div>
    <div class="card pink" data-morph="math"><div class="number">02 · MATHEMATICS</div><h3>수학</h3><p>행렬은 여러 센서의 측정값과 거울 작동 장치 사이의 관계를 표현한다.</p><p style="margin-top:12px">행렬의 곱셈으로 여러 작동 명령을 계산할 수 있다.</p></div>
    <div class="card blue" data-morph="technology"><div class="number">03 · TECHNOLOGY</div><h3>과학기술</h3><p>행렬을 이용한 계산은 실제 광학 장치의 제어에 활용된다.</p><p style="margin-top:12px">천문학, 의학, 항공우주 분야와 연결된다.</p></div>
  </div>
  <div class="card" data-morph="conclusion" style="padding:36px 48px">
    <div class="number">CONCLUSION</div>
    <h3>행렬은 단순한 수학적 계산 도구가 아니다.</h3>
    <p class="lead">여러 측정값 사이의 관계를 표현하고 복잡한 장치를 제어하는 중요한 수학적 도구이다.</p>
    <p style="margin-top:14px">적응 광학은 행렬과 물리학이 결합하여 실제 문제를 해결하는 대표적인 사례이다.</p>
  </div>`},
{title:"참고문헌",kicker:"11 · REFERENCES",html:`
  <div class="reference-list" data-morph="references">
    <div class="reference"><b>1. European Southern Observatory (ESO)</b><span>What is Active and Adaptive Optics?</span><span><a href="https://www.eso.org/sci/facilities/develop/ao/what_ao.html" target="_blank" rel="noopener">eso.org · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>2. NOIRLab</b><span>Introduction to Adaptive Optics</span><span><a href="https://www.ctio.noirlab.edu/~atokovin/tutorial/intro.html" target="_blank" rel="noopener">ctio.noirlab.edu · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>3. European Southern Observatory (ESO)</b><span>Adaptive Optics Modes</span><span><a href="https://www.eso.org/sci/facilities/develop/ao/ao_modes.html" target="_blank" rel="noopener">eso.org · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>4. NASA</b><span>Deformable Mirrors in Space</span><span><a href="https://science.nasa.gov/science-research/science-enabling-technology/deformable-mirrors-in-space-key-technology-todirectly-image-earth-twins/" target="_blank" rel="noopener">nasa.gov · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>5. Akyol et al. (2021)</b><span>Adaptive optics: principles and applications in ophthalmology. Eye, 35, 244–264.</span><span><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7852593/" target="_blank" rel="noopener">PubMed Central · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>6. European Space Agency (ESA)</b><span>UltraAir Project</span><span><a href="https://resilience.esa.int/archives/projects/ultraair" target="_blank" rel="noopener">esa.int · 원문 열기 ↗</a></span></div>
    <div class="reference"><b>7. TNO (2026)</b><span>Airbus and TNO demonstrate secure laser link between aircraft and satellite</span><span><a href="https://www.tno.nl/en/newsroom/2026/02/airbus-tno-demonstrate-secure-laser-link" target="_blank" rel="noopener">tno.nl · 원문 열기 ↗</a></span></div>
  </div>
  <div class="footer-note">참고문헌의 문서 제목과 게시 연도는 발표 전 원문 대조 권장.</div>`}
];