// JS 사용 가능 표시 (스크롤 등장 요소는 .js 일 때만 숨김 처리)
document.documentElement.classList.add('js');

// 영문 페이지(/en/, <html lang="en">) 여부 : 화면 문구를 언어에 맞게 고름
var IS_EN = document.documentElement.lang === 'en';

var REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', function () {
  initHeader();
  initBarWidth();
  initReveal();
  initTopButton();
});

// 맨 위로 버튼 : 첫 화면을 지나면 노출
function initTopButton() {
  var btn = document.querySelector('[data-top]');
  if (!btn) return;

  window.addEventListener('scroll', function () {
    btn.classList.toggle('is-show', window.scrollY > window.innerHeight);
  }, { passive: true });

  btn.addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
  });
}

// 헤더 : 스크롤 시 배경 표시 + 아래로 스크롤하면 숨김 · 위로 스크롤하면 다시 노출 + 모바일 메뉴 토글
function initHeader() {
  var header = document.getElementById('header');
  if (!header) return;

  var toggle = header.querySelector('[data-menu-toggle]');
  var ticking = false;
  var lastY = window.scrollY;
  var HIDE_FROM = 80; // 이 위치보다 아래에서만 숨김 (페이지 맨 위에서는 항상 노출)
  var DELTA = 6;      // 작은 흔들림은 무시

  function update() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);

    if (Math.abs(y - lastY) > DELTA) {
      // 모바일 메뉴가 열려 있으면 숨기지 않음
      var hide = y > lastY && y > HIDE_FROM && !header.classList.contains('is-open');
      header.classList.toggle('is-hidden', hide);
      lastY = y;
    }
    ticking = false;
  }

  function closeMenu() {
    header.classList.remove('is-open');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', IS_EN ? 'Open menu' : '메뉴 열기');
    }
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();

  if (toggle) {
    toggle.addEventListener('click', function () {
      var isOpen = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? (IS_EN ? 'Close menu' : '메뉴 닫기') : (IS_EN ? 'Open menu' : '메뉴 열기'));
    });
  }

  header.querySelectorAll('.gnb a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1024) closeMenu();
  });
}

// data-w 값을 막대 너비 변수(--w)로 변환
function initBarWidth() {
  document.querySelectorAll('[data-w]').forEach(function (el) {
    el.style.setProperty('--w', el.getAttribute('data-w') + '%');
  });
}

// 제목을 <br> 기준 줄 단위로 감싸기 (data-reveal="lines")
// class 가 붙은 <br>(br-pc / br-mo)는 반응형 줄바꿈이라 나누지 않음
function splitLines(el) {
  var lines = el.innerHTML.split(/<br\s*\/?>/i);
  el.innerHTML = lines.map(function (html) {
    return '<span class="line"><span class="line-inner">' + html.trim() + '</span></span>';
  }).join('');

  // 줄마다 지연시간 (컨테이너의 delay-n 은 첫 줄 시작 시점)
  var base = parseFloat(window.getComputedStyle(el).transitionDelay) || 0;
  el.querySelectorAll('.line-inner').forEach(function (inner, i) {
    inner.style.transitionDelay = (base + i * 0.12).toFixed(2) + 's';
  });
}

// 스크롤 등장 애니메이션 (data-reveal → is-visible)
function initReveal() {
  document.querySelectorAll('[data-reveal="lines"]').forEach(splitLines);

  var items = document.querySelectorAll('[data-reveal]');

  if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });

  items.forEach(function (el) { io.observe(el); });
}
