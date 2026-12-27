var UI_REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', function () {
  initMockScale();
  initTyping();
  initTour();
  initStack();
  initTrial();
  initSceneTabs();
  initMetricIntro();
  initProblem();
  initStandard();
  initReportGather();
  initReportScrub();
  initPortalScrub();
  initChars();
  initTextFill();
  initScrollFx();
  initScrollScene();
  initParallax();
  initHScroll();
  initCounter();
  initSpotlight();
  initAccordion();
  initFaqTab();
  initChips();
  initContactForm();
});

// 목업 화면 : 1280px 기준 캔버스를 프레임 너비에 맞춰 축소
function initMockScale() {
  var views = document.querySelectorAll('[data-mock-view]');
  if (!views.length) return;

  function fit(view) {
    view.style.setProperty('--mock-scale', (view.clientWidth / 1280).toFixed(4));
  }

  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) { fit(entry.target); });
    });
    views.forEach(function (view) { ro.observe(view); });
  } else {
    views.forEach(fit);
    window.addEventListener('resize', function () { views.forEach(fit); });
  }
}

// 히어로 스크롤 색칠 → 제목 축소 (data-typing > data-type)
// 1) 글자를 span.tchar 로 쪼개 연한 회색으로 깔아두고, 스크롤하는 만큼 커서를 앞세워 한 글자씩 채움
//    방금 칠한 글자(is-new)는 포인트 컬러 → 뒤로 밀리면 진한 색(is-on)
// 2) 색칠 도중부터 --intro 0 → 1 : 제목이 작아지며 위로, 설명 등장 (CSS)
//    고정 구간이 끝날 즈음 다음 섹션이 아래에서 올라와 작아진 제목 · 설명 바로 아래에 자리 잡음 (CSS 음수 margin)
function initTyping() {
  var hero = document.querySelector('[data-typing]');
  var title = hero ? hero.querySelector('[data-type]') : null;
  if (!title) return;

  var content = hero.querySelector('.visual-content');
  var titBox = hero.querySelector('.visual-tit-box');
  var desc = hero.querySelector('.visual-desc');
  var label = title.textContent.replace(/\s+/g, ' ').trim();
  var chars = [];

  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        // 단어 단위로 묶어(nowrap) 줄바꿈이 단어 중간 · 커서 앞뒤에서 생기지 않게 함 → 칠해지는 동안 글자가 윗줄로 튀지 않음
        var word = null;
        Array.prototype.forEach.call(child.textContent.replace(/\s+/g, ' '), function (ch) {
          if (ch === ' ') {
            word = null;
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          if (!word) {
            word = document.createElement('span');
            word.className = 'tword';
            frag.appendChild(word);
          }
          var span = document.createElement('span');
          span.className = 'tchar';
          span.setAttribute('aria-hidden', 'true');
          span.textContent = ch;
          word.appendChild(span);
          chars.push(span);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        split(child);
      }
    });
  }

  split(title);
  title.setAttribute('aria-label', label);
  if (!chars.length) return;

  var caret = document.createElement('span');
  caret.className = 'type-caret';
  caret.setAttribute('aria-hidden', 'true');

  function placeCaretAfter(ch) {
    ch.parentNode.insertBefore(caret, ch.nextSibling);
  }

  // 다음 섹션 (카드) : 카드 등장(--cards-p) · 제목 교체(--swap-p) 진행도와 카드 위치 보정(--stage-shift)을 넘겨줌
  var next = hero.nextElementSibling;

  // 스티커 : 말풍선 꼬리(오른쪽 아래)가 커서 바로 위를 가리키도록 위치 (기준 : .visual-tit-wrap)
  var sticker = hero.querySelector('.visual-sticker');

  function placeSticker() {
    if (!sticker || !caret.parentNode || !sticker.offsetHeight) return;
    // 첫 줄에만 따라감 : 첫 줄 끝에 닿으면 투명하게 사라지고, 둘째 줄에서는 첫 줄 끝에 머무름
    var cx = caret.offsetLeft;
    var cy = caret.offsetTop;
    var firstTop = chars[0].offsetTop;
    var half = chars[0].offsetHeight * 0.5;
    var last = chars[0];
    for (var i = 0; i < chars.length && chars[i].offsetTop - firstTop < half; i++) last = chars[i];
    var atEnd = caret.previousSibling === last;
    if (cy - firstTop > half) {
      var prev = caret.previousSibling;
      cx = last.offsetLeft + last.offsetWidth + 3;
      cy = last.offsetTop + (prev && prev.offsetTop !== undefined ? caret.offsetTop - prev.offsetTop : 0);
      atEnd = true;
    }
    hero.classList.toggle('is-sticker-off', atEnd);
    sticker.style.setProperty('--stk-x', (cx - sticker.offsetWidth + 12).toFixed(1) + 'px');
    sticker.style.setProperty('--stk-y', (cy - sticker.offsetHeight - 4).toFixed(1) + 'px');
    // 첫 배치가 끝난 다음 프레임부터 이동 애니메이션 적용
    if (!hero.classList.contains('is-sticker-ready')) {
      requestAnimationFrame(function () { hero.classList.add('is-sticker-ready'); });
    }
  }

  // 작아진 제목 · 설명의 최종 위치 계산 (transform 은 offset 값에 영향 없음)
  var MIN_TOP_GAP = 16;   // 작아진 제목 박스 위 최소 여백 (실제 값은 measure 에서 화면 중앙 정렬로 계산)
  var DESC_GAP = 4;   // 제목 박스와 설명 사이
  var BOTTOM_GAP = 40; // 설명과 다음 섹션 사이

  function measure() {
    if (!content || !titBox) return;
    var s = parseFloat(getComputedStyle(content).getPropertyValue('--intro-s')) || 0.5;
    var h = titBox.offsetHeight;
    var center = titBox.offsetTop + h / 2;
    var finalH = h * s;
    // 제목 · 설명 · 카드 영역 전체가 고정 화면(헤더 아래)의 세로 중앙에 오도록 위 여백 계산
    var anchorEl = next ? next.querySelector('[data-hero-anchor]') : null;
    var TOP_GAP = MIN_TOP_GAP;
    if (anchorEl) {
      // 카드 영역은 캔버스(800px)보다 카드(24 ~ 544px)가 짧으므로 실제 카드 아래끝까지만 높이로 계산
      var docEl = anchorEl.querySelector('.shift-doc');
      var canvasEl = anchorEl.querySelector('.mock-canvas');
      var visibleH = anchorEl.offsetHeight;
      if (docEl && canvasEl && canvasEl.offsetHeight) {
        visibleH = anchorEl.offsetHeight * (docEl.offsetTop + docEl.offsetHeight) / canvasEl.offsetHeight;
      }
      // 작업 창 단계(data-active 1) : 창 아래 빈 캔버스만큼 절반 내려 중앙 정렬 (--mid-shift)
      if (next) next.style.setProperty('--mid-shift', ((anchorEl.offsetHeight - visibleH) / 2).toFixed(1) + 'px');
      var blockH = finalH + (desc ? DESC_GAP + desc.offsetHeight : 0) + BOTTOM_GAP + visibleH;
      TOP_GAP = Math.max(MIN_TOP_GAP, (content.offsetHeight - blockH) / 2);
      // 모바일 : 세로로 쌓인 카드가 화면보다 길어 중앙 정렬이 안 됨 → 작아진 제목을 다음 섹션 제목 자리(.shift-tit)에 맞춰 카드와 겹치지 않게 함
      //          (두 고정 박스 모두 화면 맨 위 기준이라 offsetTop 끼리 비교)
      var nextTit = next.querySelector('.shift-tit');
      if (nextTit && window.matchMedia('(max-width: 768px)').matches) {
        TOP_GAP = Math.max(MIN_TOP_GAP, nextTit.offsetTop - content.offsetTop);
      }
    }
    // 모바일 : 작아진 제목 박스의 아래 패딩만큼 설명을 끌어올려 제목에 더 붙임
    var descGap = window.matchMedia('(max-width: 768px)').matches ? -8 : DESC_GAP;
    var dy = TOP_GAP + finalH / 2 - center;
    var space = TOP_GAP + finalH;

    hero.style.setProperty('--intro-dy', dy.toFixed(1) + 'px');
    if (desc) {
      var descTop = TOP_GAP + finalH + descGap;
      hero.style.setProperty('--desc-dy', (descTop - desc.offsetTop).toFixed(1) + 'px');
      space = descTop + desc.offsetHeight + BOTTOM_GAP;
    }
    hero.style.setProperty('--intro-space', space.toFixed(1) + 'px');
    // 다음 섹션은 히어로와 함께 화면 맨 위에 고정됨 → 카드 영역([data-hero-anchor])이 작아진 제목 · 설명 바로 아래 오도록 내릴 거리
    var anchor = next ? next.querySelector('[data-hero-anchor]') : null;
    if (anchor) next.style.setProperty('--stage-shift', (content.offsetTop + space - anchor.offsetTop).toFixed(1) + 'px');
    placeSticker();
  }

  // 동작 줄이기 : 색칠 · 축소가 끝난 상태로 고정
  if (UI_REDUCED) {
    chars.forEach(function (ch) { ch.classList.add('is-on'); });
    placeCaretAfter(chars[chars.length - 1]);
    hero.style.setProperty('--intro', '1');
    if (next) next.style.setProperty('--cards-p', '1');
    measure();
    window.addEventListener('resize', measure);
    return;
  }

  // 구간(vh) : 처음엔 전부 연한 상태 → FILL_START ~ FILL_END 색칠
  //            색칠이 다 끝나기 전 INTRO_START 부터 같이 작아지며 위로 → INTRO_END 에서 끝
  //            INTRO_END ~ HOLD_END : 문구는 멈춰 있고 아래 카드가 서서히 나타남
  //            HOLD_END ~ SWAP_END : 히어로 문구가 사라지고 그 자리에 다음 섹션 제목이 나타남 (= CSS 고정 구간 330vh)
  var FILL_START = 0.1;
  var FILL_END = 1.6;
  var INTRO_START = 0.9;
  var INTRO_END = 2.5;
  var HOLD_END = 3;
  var SWAP_END = 3.3;
  var TRAIL = 3; // 방금 칠한 글자 몇 개는 포인트 컬러로 보였다가 진하게 바뀜
  var lastOn = -1;
  var ticking = false;

  function clamp(v) {
    return Math.min(Math.max(v, 0), 1);
  }

  // 모바일 : 작은 화면에서 장면 변화가 급하게 느껴지지 않도록 모든 구간을 1.3배 길게 (CSS .sec-visual 높이 · 겹침 여백도 같은 배율)
  var heroMq = window.matchMedia('(max-width: 768px)');

  function update() {
    var vh = window.innerHeight;
    var scrolled = -hero.getBoundingClientRect().top / vh / (heroMq.matches ? 1.3 : 1);
    var fillP = clamp((scrolled - FILL_START) / (FILL_END - FILL_START));
    var introP = clamp((scrolled - INTRO_START) / (INTRO_END - INTRO_START));
    var on = Math.round(fillP * chars.length);

    if (on !== lastOn) {
      var typing = on > 0 && on < chars.length;
      chars.forEach(function (ch, idx) {
        ch.classList.toggle('is-on', idx < on);
        ch.classList.toggle('is-new', typing && idx < on && idx >= on - TRAIL);
      });
      if (on === 0) {
        chars[0].parentNode.insertBefore(caret, chars[0]);
      } else {
        placeCaretAfter(chars[on - 1]);
      }
      placeSticker();
      // 색칠 중에는 커서 깜빡임 멈춤
      hero.classList.toggle('is-typing', typing);
      lastOn = on;
    }

    hero.style.setProperty('--intro', introP.toFixed(3));
    var swapP = clamp((scrolled - HOLD_END) / (SWAP_END - HOLD_END));
    hero.style.setProperty('--swap', swapP.toFixed(3));
    // AI 감지 연출(스캔 선 → 도장) 진행도 : 카드가 다 나타난 시점(INTRO_END)부터 SWAP_END 까지의 긴 구간 (제목 교체 구간보다 길어 천천히 볼 수 있음)
    if (next) {
      var aiP = clamp((scrolled - INTRO_END) / (SWAP_END - INTRO_END));
      next.classList.toggle('is-stamp', aiP >= 0.35);   // AI 도장이 "통통통" 찍히는 시점 (되돌리면 해제 → 다시 올 때 다시 찍힘)
    }
    if (next) {
      next.style.setProperty('--cards-p', clamp((scrolled - INTRO_END) / (HOLD_END - INTRO_END)).toFixed(3));
      next.style.setProperty('--swap-p', swapP.toFixed(3));
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    update();
  });
  measure();
  update();
  // 웹폰트 로드 후 제목 크기가 바뀌므로 다시 계산
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
}

/*
  고객사 포털 투어 (data-tour) : 투어 단계(initScrollScene) 앞부분 연출
  1) 0 ~ EXIT_END(vh) : 제목이 위로 빠지고(--exit), 그 자리만큼 대시보드가 올라오며 커짐 (CSS)
  2) EXIT_END ~ data-scrolly-offset(vh) : 좌우 배치 전환 (1025px 이상)
     큰 대시보드 배치와 좌우 배치(.is-split)에서 대시보드 위치를 한 번씩 재 두고,
     진행도 0 ~ 0.5 : 큰 배치에서 대시보드를 좌우 배치 위치 쪽으로 이동 · 단계 설명은 사라짐
     진행도 0.5 ~ 1 : 좌우 배치로 바꾼 뒤 나머지 이동 · 단계 설명이 왼쪽에서 나타남
*/
function initTour() {
  var tour = document.querySelector('[data-tour]');
  if (!tour) return;

  var head = tour.querySelector('.tour-head');
  var frame = tour.querySelector('.tour-frame');
  var capsEls = [tour.querySelector('.tour-caps'), tour.querySelector('.tour-progress')].filter(Boolean);
  var splitMq = window.matchMedia('(min-width: 1025px)');
  // data-tour-fixed : 대시보드 크기 고정(확대·축소 없음) · 좌우 배치가 되기 전에는 단계 설명을 숨김 · 배치 완료 후 .is-ready (커서 노출)
  var FIXED = tour.hasAttribute('data-tour-fixed');
  var EXIT_END = 0.6;
  var SPLIT_END = (parseFloat(tour.getAttribute('data-scrolly-offset')) || 120) / 100;
  var HEAD_GAP = 8; // 제목과 대시보드 사이 (tour-sticky gap 별도)
  var splitRects = null;
  var ticking = false;

  function clamp(v) {
    return Math.min(Math.max(v, 0), 1);
  }

  // 제목 높이만큼 대시보드 위 공간 확보
  function measureHead() {
    if (head) tour.style.setProperty('--intro-space', (head.offsetHeight + HEAD_GAP) + 'px');
  }

  function rectOf(el) {
    return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, w: el.offsetWidth };
  }

  function measureSplit() {
    splitRects = null;
    if (!frame || UI_REDUCED || !splitMq.matches) return;
    var wasSplit = tour.classList.contains('is-split');
    var prevExit = tour.style.getPropertyValue('--exit');
    // 큰 대시보드 상태(--exit 1) 기준으로 측정
    tour.style.setProperty('--exit', '1');
    tour.classList.remove('is-split');
    var big = rectOf(frame);
    tour.classList.add('is-split');
    var split = rectOf(frame);
    tour.classList.toggle('is-split', wasSplit);
    tour.style.setProperty('--exit', prevExit);
    splitRects = { big: big, split: split };
  }

  function applySplit(t) {
    if (!splitRects) {
      tour.classList.remove('is-split');
      if (frame) frame.style.transform = '';
      capsEls.forEach(function (el) { el.style.removeProperty('--caps-o'); el.style.transform = ''; });
      return;
    }
    var b = splitRects.big;
    var sp = splitRects.split;
    var isSplit = t >= 0.5;
    var from = isSplit ? sp : b;  // 현재 실제 배치
    var to = isSplit ? b : sp;    // 반대쪽 배치
    var k = isSplit ? 1 - t : t;  // 반대쪽으로 옮겨 보이는 정도
    tour.classList.toggle('is-split', isSplit);
    frame.style.transform = t > 0 && t < 1
      ? 'translate(' + ((to.x - from.x) * k).toFixed(1) + 'px, ' + ((to.y - from.y) * k).toFixed(1) + 'px) scale(' + (1 + (to.w / from.w - 1) * k).toFixed(4) + ')'
      : '';
    var capsO = isSplit ? (t - 0.5) * 2 : (FIXED ? 0 : 1 - t * 2);
    capsEls.forEach(function (el) {
      el.style.setProperty('--caps-o', capsO.toFixed(3));
      el.style.transform = isSplit && t < 1 ? 'translateX(' + ((1 - t) * -60).toFixed(1) + 'px)' : '';
    });
  }

  function update() {
    var scrolled = -tour.getBoundingClientRect().top / window.innerHeight;
    // 동작 줄이기 : 제목을 둔 채 위아래 배치 유지
    var exitP = UI_REDUCED ? 0 : clamp(scrolled / EXIT_END);
    var splitP = clamp((scrolled - EXIT_END) / (SPLIT_END - EXIT_END));
    tour.style.setProperty('--exit', exitP.toFixed(3));
    applySplit(splitP);
    tour.classList.toggle('is-ready', splitRects ? splitP >= 1 : exitP >= 1);
    ticking = false;
  }

  function refresh() {
    measureHead();
    measureSplit();
    update();
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', refresh);
  refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
}

// 제목을 글자 단위 span.char 로 쪼개기 (data-chars)
// 글자마다 --ci (0~1, 문장 안 위치)를 넣어 CSS 가 진행도 --tp 에 맞춰 순서대로 노출
function initChars() {
  document.querySelectorAll('[data-chars]').forEach(function (el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    var chars = [];

    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType !== 3) return;
      var frag = document.createDocumentFragment();
      var word = null; // 영문 : 단어 단위로 묶어 줄바꿈이 단어 중간에서 생기지 않게 함
      Array.prototype.forEach.call(node.textContent, function (ch) {
        if (/\s/.test(ch)) {
          word = null;
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        if (IS_EN && !word) {
          word = document.createElement('span');
          word.className = 'char-word';
          frag.appendChild(word);
        }
        var span = document.createElement('span');
        span.className = 'char';
        span.setAttribute('aria-hidden', 'true');
        span.textContent = ch;
        (word || frag).appendChild(span);
        chars.push(span);
      });
      el.replaceChild(frag, node);
    });

    chars.forEach(function (span, i) {
      span.style.setProperty('--ci', (i / chars.length).toFixed(3));
    });
    el.setAttribute('aria-label', label);
  });
}

// 문장을 단어 단위 span.word 로 쪼개기 (data-fill)
function initTextFill() {
  function splitNode(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          var span = document.createElement('span');
          span.className = 'word';
          span.textContent = part;
          frag.appendChild(span);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        splitNode(child);
      }
    });
  }

  document.querySelectorAll('[data-fill]').forEach(splitNode);
}

// 스크롤 연동 값 : 카드 확장(--enter) / 문장 채우기(data-fill-scene)
function initScrollFx() {
  var enters = document.querySelectorAll('[data-enter]');
  var fillScenes = document.querySelectorAll('[data-fill-scene]');
  var metric = document.querySelector('[data-metric-scene]');
  var ticking = false;

  // 동작 줄이기 : 문장은 다 채운 상태, 나머지는 CSS 기본값(--enter:1)
  if (UI_REDUCED) {
    document.querySelectorAll('[data-fill] .word').forEach(function (w) { w.classList.add('is-on'); });
    return;
  }

  function clamp(v) {
    return Math.min(Math.max(v, 0), 1);
  }

  function update() {
    var vh = window.innerHeight;

    // 섹션 윗변이 화면 아래 → 위 끝까지 오는 동안 0 → 1
    // 카드 확장 + 제목 글자 등장 (확장이 절반쯤 됐을 때부터)
    enters.forEach(function (el) {
      var top = el.getBoundingClientRect().top;
      var enter = clamp(1 - top / vh);
      el.style.setProperty('--enter', enter.toFixed(3));
      el.style.setProperty('--tp', ((enter - 0.4) * 1.9).toFixed(3));
    });

    // 7개 지표 : 고정 구간 진행도 → 카드 비행(--p), 제목 글자(--tp, 앞쪽 45% 구간)
    if (metric) {
      var mRect = metric.getBoundingClientRect();
      var mp = clamp(-mRect.top / (mRect.height - vh));
      metric.style.setProperty('--p', mp.toFixed(3));
      metric.style.setProperty('--tp', (mp / 0.45).toFixed(3));
    }

    // sticky 구간을 지나는 비율만큼 단어 색 채우기
    fillScenes.forEach(function (scene) {
      var rect = scene.getBoundingClientRect();
      var words = scene.querySelectorAll('.word');
      var p = clamp(-rect.top / ((rect.height - vh) * 0.8));
      var on = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('is-on', i < on); });
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/*
  스크롤 장면 (data-scrolly)
  - data-scrolly="progress" data-steps="n" : 영역 스크롤 진행도를 n 단계로 나눔 (sticky 장면)
    (data-scrolly-offset="vh" : 영역 앞부분 vh 만큼은 건너뛰고 그 뒤부터 단계 계산)
  - data-scrolly (값 없음)               : [data-step] 중 화면 55% 지점을 지난 마지막 단계
  공통 : 컨테이너 data-active="단계", --scene-p (영역 진행도 0~1, 타임라인 선 채우기)
         [data-step] · [data-idx="단계"] → is-active
         [data-range="시작-끝"] → 단계가 범위 안이면 is-active (챕터)
         [data-from="단계"] → 해당 단계부터 is-shown (지표 막대 누적)
*/
function initScrollScene() {
  var scenes = [];

  document.querySelectorAll('[data-scrolly]').forEach(function (el) {
    var scene = {
      el: el,
      mode: el.getAttribute('data-scrolly'),
      count: parseInt(el.getAttribute('data-steps'), 10) || 1,
      offset: parseFloat(el.getAttribute('data-scrolly-offset')) || 0,
      steps: el.querySelectorAll('[data-step]'),
      idxEls: el.querySelectorAll('[data-idx]'),
      rangeEls: el.querySelectorAll('[data-range]'),
      fromEls: el.querySelectorAll('[data-from]'),
      tickBox: el.querySelector('[data-ticks]'),
      ticks: [],
      current: -1,
      currentTick: -1
    };

    // 눈금 생성
    if (scene.tickBox) {
      var tickCount = parseInt(scene.tickBox.getAttribute('data-ticks'), 10) || 16;
      for (var t = 0; t < tickCount; t++) scene.tickBox.appendChild(document.createElement('i'));
      scene.ticks = scene.tickBox.querySelectorAll('i');
    }

    scenes.push(scene);
  });

  if (!scenes.length) return;

  var ticking = false;

  function clamp(v) {
    return Math.min(Math.max(v, 0), 1);
  }

  function apply(scene, idx) {
    scene.current = idx;
    scene.el.setAttribute('data-active', idx);
    scene.steps.forEach(function (step, i) { step.classList.toggle('is-active', i === idx); });
    scene.idxEls.forEach(function (el) {
      var n = parseInt(el.getAttribute('data-idx'), 10);
      el.classList.toggle('is-active', n === idx);
      el.classList.toggle('is-past', n < idx);
    });
    scene.rangeEls.forEach(function (el) {
      var range = el.getAttribute('data-range').split('-');
      el.classList.toggle('is-active', idx >= parseInt(range[0], 10) && idx <= parseInt(range[1], 10));
    });
    scene.fromEls.forEach(function (el) {
      el.classList.toggle('is-shown', idx >= parseInt(el.getAttribute('data-from'), 10));
    });
  }

  function updateScene(scene, vh) {
    var rect = scene.el.getBoundingClientRect();
    var idx = 0;

    if (scene.mode === 'progress') {
      // data-scrolly-offset(vh) : 앞부분은 다른 연출 구간이라 그 이후부터 단계 계산
      // 동작 줄이기 설정 시 마지막 단계(완성 화면)로 고정
      var off = vh * scene.offset / 100;
      var p = UI_REDUCED ? 1 : clamp((-rect.top - off) / (rect.height - vh - off));
      idx = Math.min(scene.count - 1, Math.floor(p * scene.count));
      scene.el.style.setProperty('--scene-p', p.toFixed(4));
      // 도입 구간(앞부분 offset) 진행도 0~1 : 제목만 보이는 구간
      if (off > 0) scene.el.style.setProperty('--intro-p', (UI_REDUCED ? 1 : clamp(-rect.top / off)).toFixed(4));
    } else {
      scene.steps.forEach(function (step, i) {
        if (step.getBoundingClientRect().top < vh * 0.55) idx = i;
      });
      // 화면 55% 지점이 영역을 얼마나 지났는지
      scene.el.style.setProperty('--scene-p', clamp((vh * 0.55 - rect.top) / rect.height).toFixed(3));
    }

    if (idx !== scene.current) apply(scene, idx);

    // 눈금 : 화면 가운데가 영역 안에 있을 때만 노출, 진행도만큼 이동
    if (scene.ticks.length) {
      var mid = vh * 0.5;
      var inView = rect.top < mid && rect.bottom > mid;
      scene.tickBox.classList.toggle('is-show', inView);
      if (inView) {
        var tickIdx = Math.min(scene.ticks.length - 1, Math.floor(((mid - rect.top) / rect.height) * scene.ticks.length));
        if (tickIdx !== scene.currentTick) {
          scene.currentTick = tickIdx;
          scene.ticks.forEach(function (tick, i) { tick.classList.toggle('is-active', i === tickIdx); });
        }
      }
    }
  }

  function update() {
    var vh = window.innerHeight;
    scenes.forEach(function (scene) { updateScene(scene, vh); });
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}

// 마우스 시차 (data-parallax) : 영역 중심 기준 -1~1 을 부드럽게 따라가며 --px / --py 갱신
function initParallax() {
  var areas = document.querySelectorAll('[data-parallax]');
  if (!areas.length || UI_REDUCED || window.matchMedia('(hover: none)').matches) return;

  areas.forEach(function (area) {
    var target = { x: 0, y: 0 };
    var cur = { x: 0, y: 0 };
    var running = false;

    function loop() {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      area.style.setProperty('--px', cur.x.toFixed(3));
      area.style.setProperty('--py', cur.y.toFixed(3));

      if (Math.abs(target.x - cur.x) > 0.001 || Math.abs(target.y - cur.y) > 0.001) {
        requestAnimationFrame(loop);
      } else {
        running = false;
      }
    }

    function start() {
      if (!running) {
        running = true;
        requestAnimationFrame(loop);
      }
    }

    area.addEventListener('mousemove', function (e) {
      var rect = area.getBoundingClientRect();
      target.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      target.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      start();
    });

    area.addEventListener('mouseleave', function () {
      target.x = 0;
      target.y = 0;
      start();
    });
  });
}

// 숫자 카운트업 (data-count) : 보이면 0 → 목표값
function initCounter() {
  var nums = document.querySelectorAll('[data-count]');
  if (!nums.length || UI_REDUCED || !('IntersectionObserver' in window)) return;

  function run(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var duration = 1600;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      // 등장 애니메이션이 끝날 즈음 시작
      setTimeout(function () { run(entry.target); }, 500);
      io.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  nums.forEach(function (el) {
    // 리포트 카드 숫자는 1200px 이하에서 스크롤 연동(initReportScrub)이 맡음
    if (window.innerWidth <= 1200 && el.closest('.report-card')) return;
    el.textContent = '0';
    io.observe(el);
  });
}

// 마우스 스포트라이트 (data-spotlight) : 커서 위치를 --mx / --my 로 전달
function initSpotlight() {
  if (window.matchMedia('(hover: none)').matches) return;

  document.querySelectorAll('[data-spotlight]').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      el.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });
}

// 아코디언 (한 번에 하나만 열림)
function initAccordion() {
  document.querySelectorAll('[data-acc]').forEach(function (acc) {
    var items = acc.querySelectorAll('[data-acc-item]');

    items.forEach(function (item) {
      var btn = item.querySelector('[data-acc-btn]');

      btn.addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');

        items.forEach(function (other) {
          other.classList.remove('is-open');
          other.querySelector('[data-acc-btn]').setAttribute('aria-expanded', 'false');
        });

        if (willOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  });
}

// FAQ 분류 탭 : data-faq-cat 과 같은 data-cat 질문만 노출
// '전체'일 때는 앞 LIMIT 개만 보이고, 더 보기(data-faq-more)로 나머지를 펼침
function initFaqTab() {
  var tabBox = document.querySelector('[data-faq-tabs]');
  var items = document.querySelectorAll('.sec-faq [data-acc-item]');
  var moreBtn = document.querySelector('[data-faq-more]');
  var LIMIT = 5;
  var cat = 'all';
  var expanded = false;

  function apply() {
    var n = 0;
    items.forEach(function (item) {
      var match = cat === 'all' || item.getAttribute('data-cat') === cat;
      if (match) n++;
      item.hidden = !match || (cat === 'all' && !expanded && n > LIMIT);
    });
    if (moreBtn) {
      moreBtn.parentNode.hidden = !(cat === 'all' && n > LIMIT);
      moreBtn.setAttribute('aria-expanded', String(expanded));
      moreBtn.querySelector('span').textContent = expanded
        ? (IS_EN ? 'Show Less' : 'FAQ 접기')
        : (IS_EN ? 'Show More' : '더 많은 FAQ 확인하기');
    }
  }

  if (tabBox) {
    var tabs = tabBox.querySelectorAll('[data-faq-cat]');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        cat = tab.getAttribute('data-faq-cat');
        expanded = false;
        tabs.forEach(function (other) {
          var isMe = other === tab;
          other.classList.toggle('is-active', isMe);
          other.setAttribute('aria-pressed', String(isMe));
        });
        apply();
      });
    });
  }

  if (moreBtn) {
    moreBtn.addEventListener('click', function () {
      expanded = !expanded;
      apply();
      // 접을 때는 목록 위치로 되돌림
      if (!expanded) document.querySelector('.sec-faq').scrollIntoView({ block: 'start' });
    });
  }

  apply();
}

// 문의 폼 관심 항목 칩 (복수 선택)
function initChips() {
  document.querySelectorAll('[data-chip]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var isOn = chip.classList.toggle('is-active');
      chip.setAttribute('aria-pressed', String(isOn));
    });
  });
}

// 문의 폼 문구 (한국어 / 영문)
var CONTACT_TEXT = IS_EN ? {
  submit: 'Send Message',
  submitTrial: 'Send Message',
  submitSample: 'Request a Sample Report',
  required: 'Please fill in all required fields.',
  noUrl: 'The form is unavailable right now. Please email us at info@aqbar.ai.',
  sending: 'Sending...',
  done: 'Thanks for reaching out. We\'ll be in touch soon.',
  fail: 'Something went wrong. Please try again shortly or email info@aqbar.ai.'
} : {
  submit: '도입 문의하기',
  submitTrial: '무료 체험 신청하기',
  submitSample: '샘플 리포트 요청하기',
  required: '필수 항목을 확인해주세요.',
  noUrl: '문의 접수 주소가 설정되지 않았어요. info@aqbar.ai 로 연락 주세요.',
  sending: '전송 중...',
  done: '신청이 접수되었어요. 담당자가 곧 연락드릴게요.',
  fail: '전송에 실패했어요. 잠시 후 다시 시도하시거나 info@aqbar.ai 로 연락 주세요.'
};

// 문의 폼 : 입력 확인 → Google Apps Script(contact-config.js 의 webAppUrl)로 전송
// 접수 코드 : google-apps-script/contact-handler.gs (스프레드시트 기록 + 알림 메일)
function initContactForm() {
  var form = document.querySelector('[data-contact-form]');
  if (!form) return;
  var submit = form.querySelector('[data-submit-label]');
  var msg = form.querySelector('[data-form-msg]');

  // 선택한 관심 항목에 따라 버튼 문구 변경
  function updateLabel() {
    var on = Array.prototype.map.call(form.querySelectorAll('[data-chip].is-active'), function (c) {
      return c.getAttribute('data-chip-key');
    });
    var label = CONTACT_TEXT.submit;
    if (on.indexOf('trial') > -1) label = CONTACT_TEXT.submitTrial;
    else if (on.length === 1 && on[0] === 'sample') label = CONTACT_TEXT.submitSample;
    submit.textContent = label;
  }
  form.querySelectorAll('[data-chip]').forEach(function (chip) {
    chip.addEventListener('click', updateLabel);
  });
  updateLabel();

  var sending = false;
  function showMsg(text, ok) {
    msg.classList.toggle('is-ok', !!ok);
    msg.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var firstBad = null;
    form.querySelectorAll('.frm-input[required]').forEach(function (input) {
      var bad = !input.value.trim() || (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value));
      input.classList.toggle('is-error', bad);
      if (bad && !firstBad) firstBad = input;
    });
    if (firstBad) {
      showMsg(CONTACT_TEXT.required);
      firstBad.focus();
      return;
    }

    var webAppUrl = (window.AQBAR_CONTACT_CONFIG && window.AQBAR_CONTACT_CONFIG.webAppUrl) || '';
    if (!webAppUrl) {
      showMsg(CONTACT_TEXT.noUrl);
      return;
    }

    // 관심 항목 : 화면에 보이는 이름 그대로 (스프레드시트 '문의 유형' 칸에 기록)
    var interests = Array.prototype.map.call(form.querySelectorAll('[data-chip].is-active'), function (c) {
      return c.textContent.trim();
    });
    // 영문 페이지 문의는 시트·알림 메일에서 구분되도록 맨 앞에 [EN] 표시
    if (IS_EN) interests.unshift('[EN]');
    var val = function (name) { return form.elements[name].value.trim(); };
    var payload = {
      interests: interests,
      // 예전 접수 코드와의 호환용
      inquiryType: interests.indexOf('채용 평가') >= 0 ? 'hiring' : 'diagnosis',
      name: val('name'),
      company: val('company'),
      email: val('email'),
      tel: val('tel'),
      message: val('message'),
      source: window.innerWidth < 760 ? 'mobile' : 'desktop'
    };

    sending = true;
    submit.disabled = true;
    var label = submit.textContent;
    submit.textContent = CONTACT_TEXT.sending;
    showMsg('');

    // Apps Script 는 다른 주소라 응답 내용을 읽을 수 없는 방식(no-cors)으로 보냄 (v4 와 동일)
    fetch(webAppUrl, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    })
      .then(function () {
        showMsg(CONTACT_TEXT.done, true);
        if (typeof window.gtag === 'function') {
          window.gtag('event', 'generate_lead', { interests: interests.join(', ') });
        }
        // 같은 내용이 두 번 접수되지 않도록 입력칸 비우기 (관심 항목 선택은 유지)
        form.querySelectorAll('.frm-input').forEach(function (input) { input.value = ''; });
      })
      .catch(function (err) {
        console.error('[AQbar] 문의 전송 실패:', err);
        showMsg(CONTACT_TEXT.fail);
      })
      .then(function () {
        sending = false;
        submit.disabled = false;
        submit.textContent = label;
      });
  });

  form.addEventListener('input', function (e) {
    if (e.target.classList.contains('is-error') && e.target.value.trim()) e.target.classList.remove('is-error');
  });
}

// 가로 스크롤 섹션 (data-hscroll)
// 섹션 높이 = 100vh + 등장 거리(intro) + 트랙이 넘치는 길이
// 1) 등장 : 트랙이 화면 오른쪽(intro 만큼 밀린 위치)에서 들어오며 --intro 0 → 1 (제목·카드 세로 위치 CSS)
// 2) 가로 이동 : 이어서 트랙이 넘치는 길이만큼 왼쪽으로
// 768px 이하 · 동작 줄이기 : 고정 없이 손가락 가로 스크롤(CSS)
function initHScroll() {
  var secs = document.querySelectorAll('[data-hscroll]');
  if (!secs.length) return;
  var mq = window.matchMedia('(max-width: 768px)');
  var items = [];

  secs.forEach(function (sec) {
    items.push({ sec: sec, track: sec.querySelector('[data-hscroll-track]'), dist: 0, intro: 0 });
  });

  function off() {
    return mq.matches || UI_REDUCED;
  }

  function measure() {
    items.forEach(function (it) {
      if (off()) {
        it.sec.style.height = '';
        it.sec.style.removeProperty('--intro');
        it.track.style.transform = '';
        if (UI_REDUCED && !mq.matches) it.sec.classList.add('is-static');
        return;
      }
      it.dist = Math.max(0, it.track.scrollWidth - it.track.parentNode.clientWidth);
      it.intro = Math.round(window.innerWidth * 0.55);
      it.sec.style.height = (window.innerHeight + it.intro + it.dist) + 'px';
    });
    update();
  }

  function update() {
    if (off()) return;
    var vh = window.innerHeight;
    items.forEach(function (it) {
      var rect = it.sec.getBoundingClientRect();
      var total = it.intro + it.dist;
      var moved = Math.min(Math.max(-rect.top, 0), total);
      it.track.style.transform = 'translate3d(' + (it.intro - moved).toFixed(1) + 'px, 0, 0)';
      it.sec.style.setProperty('--intro', it.intro ? Math.min(moved / it.intro, 1).toFixed(3) : 1);
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(measure, 100);
  });
  window.addEventListener('load', measure);
  measure();
}

// 페이지 쌓기 (data-stack > .ts-step) : 다음 페이지가 올라와 덮는 만큼 이전 페이지는 작아지고 어두워짐
// 각 .ts-step 에 --q (0~1) 를 넣어줌 : 다음 페이지가 화면 아래에서 올라오기 시작 → 자기 고정 위치에 닿을 때까지
function initStack() {
  var stacks = document.querySelectorAll('[data-stack]');
  if (!stacks.length || UI_REDUCED) return;
  var items = [];

  stacks.forEach(function (st) {
    var steps = st.querySelectorAll('.ts-step');
    steps.forEach(function (el, i) {
      if (steps[i + 1]) items.push({ el: el, next: steps[i + 1] });
    });
  });

  function update() {
    var vh = window.innerHeight;
    items.forEach(function (it) {
      var nextTop = it.next.getBoundingClientRect().top;
      var stick = parseFloat(getComputedStyle(it.next).top) || 0;
      var q = (vh - nextTop) / Math.max(vh - stick, 1);
      it.el.style.setProperty('--q', Math.min(Math.max(q, 0), 1).toFixed(3));
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// 테스트 계정 : 아래 제목 단어가 뒤집히듯 차례로 나타남 → 이어서 설명 · 버튼이 올라옴 (배경 궤도 링은 CSS 모션)
function initTrial() {
  var title = document.querySelector('[data-flip]');
  if (!title) return;
  var afters = Array.prototype.slice.call(document.querySelectorAll('[data-flip-after]'));
  var words = [];

  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function seg(t, start, dur) { return ease(Math.min(Math.max((t - start) / dur, 0), 1)); }

  // 제목을 단어(.trial-word) 단위로 쪼갬 (안쪽 span 은 유지)
  function splitWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span');
          w.className = 'trial-word';
          w.textContent = part;
          frag.appendChild(w);
          words.push(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1) {
        splitWords(child);
      }
    });
  }
  title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  splitWords(title);

  function update() {
    var vh = window.innerHeight;
    // 제목 윗변이 화면 95% 지점에 올 때 0 → 50% 지점에서 1, 설명 · 버튼이 이어서
    var tr = title.getBoundingClientRect();
    var q = UI_REDUCED ? 1 : Math.min(Math.max((vh * 0.95 - tr.top) / (vh * 0.45), 0), 1);
    var n = words.length;
    words.forEach(function (w, i) {
      var e = seg(q, (i / Math.max(n, 1)) * 0.55, 0.45);
      w.style.transform = 'rotateX(' + (-85 * (1 - e)).toFixed(1) + 'deg) translateY(' + (0.5 * (1 - e)).toFixed(2) + 'em)';
      w.style.opacity = Math.min(e * 1.6, 1).toFixed(3);
      w.style.filter = e < 1 ? 'blur(' + ((1 - e) * 4).toFixed(1) + 'px)' : '';
    });
    afters.forEach(function (a, i) {
      var e = seg(q, 0.7 + i * 0.1, 0.3);
      a.style.opacity = e.toFixed(3);
      a.style.translate = '0 ' + (24 * (1 - e)).toFixed(1) + 'px';
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
}

// 장면 탭 ([data-go="n"]) : 클릭하면 같은 [data-scrolly="progress"] 영역의 n번째 단계 위치로 스크롤
function initSceneTabs() {
  document.querySelectorAll('[data-go]').forEach(function (btn) {
    var scene = btn.closest('[data-scrolly="progress"]');
    if (!scene) return;
    btn.addEventListener('click', function () {
      var count = parseInt(scene.getAttribute('data-steps'), 10) || 1;
      var idx = parseInt(btn.getAttribute('data-go'), 10) || 0;
      var top = scene.getBoundingClientRect().top + window.pageYOffset;
      var span = scene.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + span * (idx + 0.5) / count, behavior: UI_REDUCED ? 'auto' : 'smooth' });
    });
  });
}

// 7개 지표 섹션 도입 : 처음 보일 때는 큰 제목(--fs-title) → 섹션이 화면에 고정되는 지점에서 작은 제목으로 (--mi 0 → 1)
function initMetricIntro() {
  var sec = document.querySelector('.sec-metric');
  if (!sec) return;

  function update() {
    var vh = window.innerHeight;
    var top = sec.getBoundingClientRect().top;
    var q = UI_REDUCED ? 1 : Math.min(Math.max((vh - top) / (vh * 0.85), 0), 1);
    sec.style.setProperty('--mi', q.toFixed(3));
  }

  // 모바일 : 화면 높이가 짧으면(iOS 주소창이 펼쳐진 상태 등) 지표 패널이 화면 밖으로 넘치지 않도록 비율 축소 (--mt-fit)
  //          제목이 작아진 상태(--mi 1) 기준으로 계산 — 측정하는 동안만 잠깐 --mi 1 로 바꿨다 되돌림
  var sticky = sec.querySelector('.metric-sticky');
  var head = sec.querySelector('.mt2-head');
  var panel = sec.querySelector('.mt2-panel');
  function fit() {
    if (!sticky || !head || !panel) return;
    if (!isMobileView()) { sec.style.removeProperty('--mt-fit'); return; }
    var prevMi = sec.style.getPropertyValue('--mi');
    sec.style.setProperty('--mi', '1');
    // 패널 위치(offsetTop : transform 영향 없음, 기준은 고정 박스) ~ 화면 아래 16px 여백까지가 쓸 수 있는 높이
    var top = 0, el = panel;
    while (el && el !== sticky) { top += el.offsetTop; el = el.offsetParent; }
    var avail = sticky.clientHeight - top - 16;
    sec.style.setProperty('--mi', prevMi);
    var s = Math.min(1, Math.max(0.6, avail / panel.offsetHeight));
    sec.style.setProperty('--mt-fit', s.toFixed(3));
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', function () { fit(); update(); });
  window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
  update();
}

// 채용 평가의 한계 : 화면 고정 + 스크롤 진행도 p
//  - 배경 흰색 로고 : scale 0 → 2.2, opacity 1 → 0 (주변 메인 컬러 글로우)
//  - 문장 1 : 단어가 왼쪽부터 차례로 (오른쪽으로 번지며) 위로 떠오르며 opacity 0 → 1 → 잠시 후 사라짐
//  - 문장 2 : 이어서 같은 방식으로 나타나 끝까지 유지
// 모바일 화면(768px 이하) 여부
function isMobileView() {
  return window.matchMedia('(max-width: 768px)').matches;
}

function initProblem() {
  var sec = document.querySelector('[data-problem]');
  if (!sec) return;
  var logo = sec.querySelector('.problem-logo');
  var label = sec.querySelector('.problem-label');
  var blocks = Array.prototype.slice.call(sec.querySelectorAll('.problem-txt'));
  var wordsOf = blocks.map(function () { return []; });

  function split(node, list) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span');
          w.className = 'pword';
          w.textContent = part;
          frag.appendChild(w);
          list.push(w);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        split(child, list);
      }
    });
  }
  blocks.forEach(function (b, i) { split(b, wordsOf[i]); });

  // 강조(em) 안의 단어마다 "em 전체에 걸친 하나의 그라디언트"가 이어지도록 시작 위치(--gx)와 전체 폭(--gw)을 계산
  var ems = Array.prototype.slice.call(sec.querySelectorAll('.problem-txt em'));
  function layoutGrad() {
    ems.forEach(function (em) {
      var ws = em.querySelectorAll('.pword');
      if (!ws.length) return;
      var first = ws[0], last = ws[ws.length - 1];
      var total = (last.offsetLeft + last.offsetWidth) - first.offsetLeft;
      ws.forEach(function (w) {
        w.style.setProperty('--gx', (w.offsetLeft - first.offsetLeft) + 'px');
        w.style.setProperty('--gw', total + 'px');
      });
    });
  }
  layoutGrad();
  window.addEventListener('resize', layoutGrad);
  window.addEventListener('load', layoutGrad);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutGrad);

  if (UI_REDUCED) { sec.classList.add('is-static'); return; }

  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function seg(t, start, dur) { return ease(Math.min(Math.max((t - start) / dur, 0), 1)); }

  // 두 문장을 이어진 하나의 글처럼 : 단어가 왼쪽부터 물결처럼 나타남 (앞 단어는 진하게, 뒤쪽은 점점 옅게 → 레퍼런스의 중간 상태)
  var all = wordsOf[0].concat(wordsOf[1]);

  function update() {
    var vh = window.innerHeight;
    var r = sec.getBoundingClientRect();
    var pRaw = -r.top / Math.max(r.height - vh, 1);   // 섹션이 고정되기 전에는 음수
    var p = Math.min(Math.max(pRaw, 0), 1);
    // 섹션이 아래에서 올라오는 동안의 진행도 (0~1) : 이 구간에 라벨·배경 글로우를 먼저 보여 흰 화면만 남지 않게 함
    var pe = Math.min(Math.max(1 - r.top / vh, 0), 1);
    sec.style.setProperty('--pe', pe.toFixed(3));

    if (logo) {
      logo.style.transform = 'scale(' + Math.max(p * 2.2, 0.02).toFixed(3) + ')';
      logo.style.opacity = (1 - p).toFixed(3);
    }
    // 라벨 : 섹션이 거의 다 올라왔을 때 아래에서 떠오르며 흐림이 걷히듯 등장 → 곧바로 문장 물결로 이어짐
    if (label) {
      var lp = Math.max(seg(pe, 0.7, 0.3), seg(p, 0, 0.04));
      label.style.opacity = lp.toFixed(3);
      label.style.transform = 'translateY(' + (24 * (1 - lp)).toFixed(1) + 'px)';
      // 흐림 효과는 데스크톱만 (모바일은 매 프레임 흐림 계산이 무거워 떠오르기 + 페이드만)
      if (!isMobileView()) label.style.filter = lp < 1 ? 'blur(' + (6 * (1 - lp)).toFixed(2) + 'px)' : '';
    }
    sec.style.setProperty('--pp', p.toFixed(3));

    var n = all.length;
    var D = 0.3;                      // 한 단어가 나타나는 데 걸리는 비율 (클수록 옅은 단어가 많이 겹쳐 보임)
    var t0 = -0.03, t1 = 0.38;         // 전체 물결 구간 : 섹션이 고정되기 직전(라벨이 자리 잡을 즈음)부터 시작, 더 짧은 구간에 다 나타남
    all.forEach(function (w, i) {
      var start = t0 + (i / Math.max(n - 1, 1)) * (t1 - t0) * (1 - D);
      var e = Math.min(Math.max((pRaw - start) / ((t1 - t0) * D), 0), 1);
      e = 1 - Math.pow(1 - e, 2);
      w.style.opacity = e.toFixed(3);
      w.style.transform = 'translate(' + (-16 * (1 - e)).toFixed(1) + 'px,' + (20 * (1 - e)).toFixed(1) + 'px)';
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
}

// 포털 섹션 오른쪽 화면 : 단계 안의 연출을 스크롤 진행도에 맞춰 진행 (연출이 끝나면 다음 단계로 넘어감)
//  단계별 진행도 sp : 단계 구간의 앞 85% 동안 0 → 1, 나머지 15% 는 완성된 화면 유지
//  1단계 : 직무 카드가 한 장씩 양옆으로 넘어감
//  2단계 : 상위 14% 등장 → 그래프 상승 → 아래로 스크롤 → 커서 이동 → 정보 툴팁
function initPortalScrub() {
  var sec = document.querySelector('.sec-stack');
  if (!sec) return;
  var steps = parseInt(sec.getAttribute('data-steps'), 10) || 3;

  var track = sec.querySelector('.sl-win[data-idx="0"] .ap-jobs-track');
  var jobCount = track ? track.children.length : 0;
  var rep = sec.querySelector('.sl-win[data-idx="1"] .rep-anim');
  var top14 = rep && rep.querySelector('.ap-top');
  var lolli = rep ? Array.prototype.slice.call(rep.querySelectorAll('.ap-lolli > *')).filter(function (el) { return el.tagName !== 'defs'; }) : [];
  var repIn = rep && rep.querySelector('.ap-rep-in');
  var tip = rep && rep.querySelector('.ap-tip');
  var cursor = sec.querySelector('.rep-cursor');

  // 3단계 : 지원자 비교 화면
  var cm = sec.querySelector('.sl-win[data-idx="2"]');
  var cmWrap = cm && cm.querySelector('.cm-wrap');
  var cmIn = cm && cm.querySelector('[data-cm-in]');
  var cmView = cm && cm.querySelector('[data-mock-view]');
  var cmCur = cm && cm.querySelector('.cm-cursor');
  var cmLegC = cm && cm.querySelector('[data-cm-legc]');
  var cmC = cm && cm.querySelector('[data-cm-c]');
  var cmReveal = cm ? Array.prototype.slice.call(cm.querySelectorAll('[data-cm-a]')) : [];
  var cmStems = cm ? Array.prototype.slice.call(cm.querySelectorAll('[data-cm-st]')) : [];
  var cmSegs = cm ? Array.prototype.slice.call(cm.querySelectorAll('[data-cm-seg]')) : [];
  var cmBoxes = cm ? Array.prototype.slice.call(cm.querySelectorAll('.cm-box')) : [];
  var cmSers = cm ? Array.prototype.slice.call(cm.querySelectorAll('[data-cm-ser]')) : [];
  var cmPop = cm && cm.querySelector('[data-cm-pop]');
  var CM_START = { '0': 0, '1': 0.16, '3': 0.6 };  // 첫 화면(고정) 안의 그래프 → 아래로 내려가며 나머지 그래프
  var cmClicked = false;

  function clamp(v) { return Math.min(Math.max(v, 0), 1); }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function seg(t, a, d) { return ease(clamp((t - a) / d)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function smooth(t, a, d) { var x = clamp((t - a) / d); return x * x * (3 - 2 * x); }

  function applyCompare(sp) {
    if (!cm || !cmIn) return;
    var max = Math.max(cmIn.offsetHeight - cmWrap.clientHeight, 0);
    cmIn.style.transform = 'translateY(' + (-max * (0.45 * smooth(sp, 0.34, 0.2) + 0.55 * smooth(sp, 0.58, 0.24))).toFixed(1) + 'px)';

    cmReveal.forEach(function (el) {
      var i = parseFloat(el.style.getPropertyValue('--i')) || 0;
      var e = seg(sp, CM_START[el.getAttribute('data-cm-a')] + i * 0.012, 0.16);
      el.style.opacity = e.toFixed(3);
      if (el.namespaceURI === 'http://www.w3.org/2000/svg') return;
      el.style.transform = 'translateY(' + (10 * (1 - e)).toFixed(1) + 'px)';
    });
    cmStems.forEach(function (el, k) {
      var e = seg(sp, 0.02 + k * 0.03, 0.18);
      el.style.opacity = e.toFixed(3);
      if (el.firstElementChild) el.firstElementChild.style.transform = 'scaleY(' + e.toFixed(3) + ')';
    });
    var ed = seg(sp, 0.06, 0.22), offs = [0, -33.3, -66.6];
    cmSegs.forEach(function (c, k) {
      c.style.strokeDasharray = (32 * ed).toFixed(2) + ' ' + (100 - 32 * ed).toFixed(2);
      c.style.strokeDashoffset = offs[k];
    });
    cmBoxes.forEach(function (b, k) {
      b.style.transform = 'scaleX(' + seg(sp, 0.2 + k * 0.012, 0.16).toFixed(3) + ')';
    });
    var er = seg(sp, 0.62, 0.2);
    cmSers.forEach(function (el) {
      el.style.opacity = er.toFixed(3);
      el.style.transform = 'scale(' + (0.35 + 0.65 * er).toFixed(3) + ')';
    });

    // 커서 : 레이더 범례 「테스트 마케터C」 로 이동해 클릭 → C 지원자가 겹쳐 보임
    var ec = seg(sp, 0.84, 0.1);
    var clicked = sp >= 0.96;
    if (cmCur && cmLegC) {
      var scale = cmView.clientWidth / 1280 || 1;
      var wr = cmWrap.getBoundingClientRect();
      var lr = cmLegC.getBoundingClientRect();
      cmCur.style.opacity = Math.min(ec * 3, 1).toFixed(3);
      cmCur.style.left = lerp(720, (lr.left - wr.left) / scale + 16, ec).toFixed(1) + 'px';
      cmCur.style.top = lerp(260, (lr.top - wr.top) / scale + 8, ec).toFixed(1) + 'px';
      if (clicked && !cmClicked) { cmCur.classList.remove('is-click'); void cmCur.offsetWidth; cmCur.classList.add('is-click'); }
      if (!clicked) cmCur.classList.remove('is-click');
    }
    cmClicked = clicked;
    if (cmLegC) { cmLegC.classList.toggle('is-on', clicked); cmLegC.classList.toggle('is-hot', clicked); }
    if (cmC) cmC.style.opacity = clicked ? '1' : '0';
  }

  function apply(sp1, sp2, sp3) {
    // 1단계 : 한 장씩 넘어가고 사이사이 잠깐 멈춤
    if (track) {
      var maxPos = Math.max(jobCount - 2, 0);
      // 스크롤 구간을 카드 수만큼 나눠, 구간을 넘을 때마다 한 장씩 넘어감 (CSS transition)
      var pos = Math.min(Math.floor(sp1 * (maxPos + 1) + 0.0001), maxPos);
      track.style.transform = 'translateX(calc(' + (-pos) + ' * (50% + 8px)))';  // 카드 한 장 + 간격만큼 정확히 이동 → 카드가 칸에 딱 맞게 고정
    }
    // 2단계
    if (rep) {
      if (top14) {
        var e0 = seg(sp2, 0, 0.12);
        top14.style.opacity = e0.toFixed(3);
        top14.style.transform = 'translateY(' + (14 * (1 - e0)).toFixed(1) + 'px)';
      }
      lolli.forEach(function (el) {
        var k = parseFloat(el.style.getPropertyValue('--i')) || 0;
        var e = seg(sp2, 0.08 + k * 0.02, 0.2);
        el.style.opacity = e.toFixed(3);
        el.style.transform = el.classList.contains('rb') ? 'scaleY(' + e.toFixed(3) + ')' : 'translateY(' + (18 * (1 - e)).toFixed(1) + 'px)';
      });
      if (repIn) repIn.style.transform = 'translateY(' + (-430 * seg(sp2, 0.42, 0.28)).toFixed(1) + 'px)';
      if (cursor) {
        var ec = seg(sp2, 0.74, 0.12);
        cursor.style.opacity = Math.min(ec * 3, 1).toFixed(3);
        cursor.style.left = lerp(470, 284, ec).toFixed(1) + 'px';
        cursor.style.top = lerp(300, 178, ec).toFixed(1) + 'px';
      }
      if (tip) {
        var et = seg(sp2, 0.88, 0.1);
        tip.style.opacity = et.toFixed(3);
        tip.style.transform = 'translateY(' + (8 * (1 - et)).toFixed(1) + 'px) scale(' + (0.96 + 0.04 * et).toFixed(3) + ')';
      }
    }
    applyCompare(sp3 || 0);
  }

  function update() {
    var vh = window.innerHeight;
    var r = sec.getBoundingClientRect();
    var p = Math.min(Math.max(-r.top / Math.max(r.height - vh, 1), 0), 1);
    var raw = p * steps;
    function local(i) { return clamp(Math.min(Math.max(raw - i, 0), 1) / 0.85); }
    if (UI_REDUCED) { apply(0, 1, 1); return; }
    apply(local(0), local(1), local(2));
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  update();
}

// One Standard : 흰 배경에서 제목 장면에 한 번 멈춤(고정) → 배경이 검정으로 바뀌며(글자는 밝게) → 고정이 풀리고 아래 내용으로 내려감
//  --sb 0 → 1 : 고정 구간 진행도 중 40~80% 에서 전환 (앞 40% 는 흰 배경으로 머묾)
function initStandard() {
  var stage = document.querySelector('[data-std-stage]');
  var sec = stage && stage.closest('.sec-standard');
  if (!sec) return;
  function clamp(v) { return Math.min(Math.max(v, 0), 1); }
  function update() {
    var vh = window.innerHeight;
    var r = stage.getBoundingClientRect();
    var p = UI_REDUCED ? 1 : clamp(-r.top / Math.max(r.height - vh, 1));
    var sb = UI_REDUCED ? 1 : (p >= 0.4 ? 1 : 0);   // 중간 회색 구간 없이 한 번에 전환
    sec.style.setProperty('--sb', sb.toFixed(3));
    sec.classList.toggle('is-dark', sb > 0.5);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

// AQbar 리포트 : 화면에 고정(sticky)된 채 스크롤하면
//  A) 카드(점수 · 레이더 · 강점 · 약점 · 면접 질문)가 하나씩 따로 가로로 늘어서 있고, 스크롤에 따라 가로로 훑으며 지나감
//  B) 가로 카드들이 투명(opacity 0)해지고
//  C) 같은 자리에 리포트 틀(바깥 프레임 + 빈 네모 칸들)이 나타난 뒤
//  D) 사방에 흩어져 있던 카드들이 날아와 각자의 칸에 들어감 → 고정이 풀리면 완성 리포트가 그대로 스크롤됨
//  --rg : 프레임 투명도 / 칸(.report-slot) 은 카드의 최종 위치 · 크기에 맞춰 JS 가 생성
function initReportGather() {
  var sec = document.querySelector('.sec-report');
  var pin = sec && sec.querySelector('.report-pin');
  var card = sec && sec.querySelector('.report-card');
  if (!pin || !card) return;
  var pieces = [
    card.querySelector('.rp-sub.is-gauge'),
    card.querySelector('.rp-sub.is-radar'),
    card.querySelector('.sw-col.is-strong'),
    card.querySelector('.sw-col.is-weak'),
    card.querySelector('.report-qna')
  ].filter(Boolean);
  // 흩어진 시작 위치 (최종 위치 기준 이동 px · 회전 deg)
  var SCATTER = [[-320, -180, -9], [-260, 250, 7], [140, 330, -5], [300, 280, 4], [340, -160, 9]];

  var GAP = 40, T = { A: 0.5, B0: 0.5, B1: 0.6, C0: 0.58, C1: 0.72, D0: 0.7, D1: 1 };   // 구간 : 가로 훑기 0~50% → 가로 카드 사라짐 50~60% → 틀 · 칸 58~72% → 카드 입장 70~100%
  var row = [], fin = [], slots = [], cardW = 0, rowY = 0, travelPx = 1, enabled = false;

  function clamp(v) { return Math.min(Math.max(v, 0), 1); }
  function range(p, a, b) { return clamp((p - a) / (b - a)); }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function clearSlots() { slots.forEach(function (s) { if (s.parentNode) s.parentNode.removeChild(s); }); slots = []; }
  function reset() {
    pieces.forEach(function (el) { el.style.transform = ''; el.style.opacity = ''; });
    card.style.setProperty('--rg', '1');
    card.style.minHeight = '';
    card.classList.remove('is-row');
    clearSlots();
  }
  function rectOf(el, cr) {
    var r = el.getBoundingClientRect();
    return { x: r.left - cr.left, y: r.top - cr.top, w: r.width, h: r.height, cx: r.left - cr.left + r.width / 2, cy: r.top - cr.top + r.height / 2 };
  }
  function measure() {
    enabled = !UI_REDUCED && window.innerWidth > 1200;
    reset();
    pin.parentElement.style.minHeight = '';
    if (!enabled) return;
    var vh = window.innerHeight;
    // 고정 유지 길이 : 부모 높이를 (고정 박스 높이 + 화면 높이의 3배) 로 직접 지정
    travelPx = vh * 3;
    pin.parentElement.style.minHeight = (pin.getBoundingClientRect().height + travelPx).toFixed(0) + 'px';
    // 1) 벤토 그리드(완성) 레이아웃의 카드 위치 · 크기 → 빈 칸 · 도착 위치
    var cr = card.getBoundingClientRect();
    cardW = cr.width;
    fin = pieces.map(function (el) { return rectOf(el, cr); });
    fin.forEach(function (it) {
      var s = document.createElement('div');
      s.className = 'report-slot';
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'left:' + it.x.toFixed(1) + 'px;top:' + it.y.toFixed(1) + 'px;width:' + it.w.toFixed(1) + 'px;height:' + it.h.toFixed(1) + 'px';
      card.insertBefore(s, card.firstChild);
      slots.push(s);
    });
    // 2) 가로 훑기용 : 카드를 내용 높이(빈 공간 없이)로 — 카드 박스 높이는 그대로 고정해 두고 .is-row 로 각 카드만 줄임
    card.style.minHeight = cr.height.toFixed(0) + 'px';
    card.classList.add('is-row');
    var cr2 = card.getBoundingClientRect(), pr = pin.getBoundingClientRect();
    row = pieces.map(function (el) { return rectOf(el, cr2); });
    var hd = sec.querySelector('.sec-head'), hb = hd ? hd.getBoundingClientRect().bottom - pr.top : vh * 0.3;   // 고정 박스 윗변 기준 좌표 (스크롤 위치와 무관하게)
    rowY = (hb + vh) / 2 - (cr2.top - pr.top);   // 제목 아래 ~ 화면 아래 사이의 세로 가운데   // 가로 카드 줄의 세로 중심 = 화면 세로 중심 (카드 윗변 기준 좌표)
    var acc = 0;   // 가로 트랙 : 카드 중심의 누적 위치
    row.forEach(function (it) { it.tc = acc + it.w / 2; acc += it.w + GAP; });
  }
  function update() {
    if (!enabled) return;
    var ir = pin.parentElement.getBoundingClientRect();
    var p = clamp(-ir.top / travelPx);
    var a = range(p, 0, T.A);                         // A : 가로 훑기
    var rowFade = 1 - range(p, T.B0, T.B1);           // B : 가로 카드 opacity 1 → 0
    var c = ease(range(p, T.C0, T.C1));               // C : 틀 · 칸 나타남
    var d = ease(range(p, T.D0, T.D1));               // D : 카드가 칸으로 입장
    var first = row[0].tc, last = row[row.length - 1].tc;
    var shift = first + (last - first) * a;
    var inRow = p < T.D0;
    card.classList.toggle('is-row', inRow);           // 가로 구간 : 카드 = 내용 높이 / 입장 구간부터 : 벤토 그리드 크기
    card.style.setProperty('--rg', c.toFixed(3));
    slots.forEach(function (s) { s.style.opacity = (c * (1 - clamp((d - 0.6) / 0.4))).toFixed(3); });
    pieces.forEach(function (el, i) {
      if (inRow) {                                    // A~C : 가로 카드 (정수 픽셀 · scale 없음 → 선명)
        var it = row[i], rx = cardW / 2 + it.tc - shift;
        el.style.transform = 'translate(' + Math.round(rx - it.cx) + 'px,' + Math.round(rowY - it.cy) + 'px)';
        el.style.opacity = rowFade.toFixed(3);
      } else {                                        // D : 흩어진 위치 → 칸
        var sc = SCATTER[i], k = 1 - d;
        el.style.transform = d >= 1 ? '' : 'translate(' + (sc[0] * k).toFixed(1) + 'px,' + (sc[1] * k).toFixed(1) + 'px) rotate(' + (sc[2] * k).toFixed(2) + 'deg) scale(' + (0.9 + 0.1 * d).toFixed(3) + ')';
        el.style.opacity = clamp(d * 2.2).toFixed(3);
      }
    });
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { update(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', function () { measure(); update(); });
  window.addEventListener('load', function () { measure(); update(); });
  measure();
  update();
}

// AQbar 리포트 · 1200px 이하(카드 모으기 연출이 꺼지는 화면) : 카드가 화면에 들어오면 자동으로 재생되는 연출
//  (화면 밖으로 완전히 나가면 처음 상태로 되돌려, 다시 들어올 때 다시 재생)
//  - 카드가 절반 이상 보이면 시작, 전체 2초 — 카드 : 아래에서 떠오르며 등장
//  - 점수 게이지 : 색 칸이 왼쪽부터 한 칸씩 채워지고 숫자 0 → 목표값
//  - 레이더 : 가운데에서 커지고 꼭짓점 숫자도 0 → 값
//  - 강점 · 약점 점수 : 0 → 값
function initReportScrub() {
  var card = document.querySelector('.report-card');
  if (!card || UI_REDUCED || !('IntersectionObserver' in window)) return;
  var pieces = Array.prototype.slice.call(card.querySelectorAll('.rp-sub, .sw-col, .report-qna'));
  var GRAY = '#e2e1ea';

  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function num(el) { return parseInt(el.getAttribute('data-v'), 10) || 0; }

  // 카드별 연출 대상 정리
  var items = pieces.map(function (el) {
    var segs = Array.prototype.slice.call(el.querySelectorAll('.gg-seg')).filter(function (s) { return s.getAttribute('fill') !== GRAY; });
    var nums = Array.prototype.slice.call(el.querySelectorAll('[data-count], .rd2-v'));
    nums.forEach(function (n) { n.setAttribute('data-v', n.getAttribute('data-count') || n.textContent); });
    return { el: el, segs: segs, segOp: segs.map(function (s) { return parseFloat(s.getAttribute('opacity')) || 1; }), nums: nums, shape: el.querySelector('.radar-shape'), raf: 0, played: false };
  });

  function paint(it, t) {
    var a = ease(Math.min(t / 0.45, 1));                       // 등장 : 앞 45%
    var b = ease(Math.min(Math.max((t - 0.15) / 0.85, 0), 1));  // 채우기 · 숫자 : 15% 부터
    it.el.style.opacity = a.toFixed(3);
    it.el.style.transform = a >= 1 ? '' : 'translateY(' + (36 * (1 - a)).toFixed(1) + 'px)';
    var n = it.segs.length;
    it.segs.forEach(function (s, i) { s.setAttribute('opacity', (it.segOp[i] * Math.min(Math.max(b * n - i, 0), 1)).toFixed(3)); });
    if (it.shape) { it.shape.style.transition = 'none'; it.shape.style.transform = 'scale(' + b.toFixed(3) + ')'; }
    it.nums.forEach(function (el) { el.textContent = Math.round(num(el) * b); });
  }
  function play(it) {
    cancelAnimationFrame(it.raf);
    var start = null, DUR = 2000;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / DUR, 1);
      paint(it, t);
      if (t < 1) it.raf = requestAnimationFrame(step);
    }
    it.raf = requestAnimationFrame(step);
  }
  function hide(it) { cancelAnimationFrame(it.raf); paint(it, 0); it.played = false; }
  function clear(it) {
    cancelAnimationFrame(it.raf);
    it.el.style.opacity = ''; it.el.style.transform = '';
    it.segs.forEach(function (s, i) { s.setAttribute('opacity', it.segOp[i]); });
    if (it.shape) { it.shape.style.transition = ''; it.shape.style.transform = ''; }
    it.nums.forEach(function (el) { el.textContent = num(el); });
  }

  var on = false;
  var io = new IntersectionObserver(function (entries) {
    if (!on) return;
    entries.forEach(function (entry) {
      var it = items[pieces.indexOf(entry.target)];
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        if (!it.played) { it.played = true; play(it); }
      } else if (!entry.isIntersecting) {
        hide(it);
      }
    });
  }, { threshold: [0, 0.5] });

  function measure() {
    var next = window.innerWidth <= 1200;
    if (next === on) return;
    on = next;
    if (on) { items.forEach(hide); pieces.forEach(function (el) { io.observe(el); }); }
    else { io.disconnect(); items.forEach(clear); }
  }
  window.addEventListener('resize', measure);
  measure();
}
