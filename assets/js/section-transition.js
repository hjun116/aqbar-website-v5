/*
  섹션 전환 (GSAP ScrollTrigger) — data-st-01 = "parallax" | "pin" | "reveal"
  - parallax : 다음 섹션이 올라오는 동안 이 섹션이 y 축으로 움직임 (data-st-y)
  - pin      : 다음 섹션이 위로 덮을 때까지 이 섹션을 고정
  - reveal   : 앞 섹션 뒤에서 이 섹션이 드러남 (data-st-y)
  - data-st-opacity="0~1", data-st-overlay="black" : 오버레이 애니메이션
  규칙 : 대상은 서로 인접한 형제 요소 / parallax·pin 은 다음 형제, reveal 은 이전 형제가 필요
  이 프로젝트는 모듈 번들러가 없어서 gsap.min.js · ScrollTrigger.min.js (assets/js/lib) 를 먼저 불러온 전역 방식으로 사용
*/
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  // iOS : 스크롤할 때 주소창이 접히며 생기는 높이 변화마다 다시 계산하면 화면이 튀므로 무시
  ScrollTrigger.config({ ignoreMobileResize: true });

  function sectionTransition01(scopeOrConfig, maybeConfig) {
    scopeOrConfig = scopeOrConfig || document;
    maybeConfig = maybeConfig || {};

    var DEFAULT_CONFIG = {
      parallaxY: 400,
      revealY: 0,
      overlayColor: 'black',
      mobile: { breakpoint: 768, strategy: 'simplify' }
    };

    function isScope(value) { return value instanceof Element || value instanceof Document; }

    function getConfig(overrides) {
      overrides = overrides || {};
      return Object.assign({}, DEFAULT_CONFIG, overrides, {
        mobile: Object.assign({}, DEFAULT_CONFIG.mobile, overrides.mobile || {})
      });
    }

    function getYValue(section, fallback) {
      var yValue = parseFloat(section.dataset.stY || String(fallback));
      return isNaN(yValue) ? fallback : yValue;
    }

    function getOpacityValue(section) {
      var v = parseFloat(section.dataset.stOpacity || '');
      if (isNaN(v)) return null;
      return Math.max(0, Math.min(1, v));
    }

    function getOverlayColor(section, fallback) { return section.dataset.stOverlay || fallback; }

    function getOverlayElement(section, color) {
      var overlay = section.querySelector('[data-st-overlay-el]');
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.setAttribute('data-st-overlay-el', '');
        overlay.setAttribute('aria-hidden', 'true');
        section.append(overlay);
      }
      if (getComputedStyle(section).position === 'static') section.style.position = 'relative';
      section.style.isolation = 'isolate';
      Object.assign(overlay.style, {
        position: 'absolute', inset: '0', zIndex: '2', pointerEvents: 'none',
        background: color, opacity: '0', willChange: 'opacity'
      });
      return overlay;
    }

    function resetOverlay(section) {
      var el = section.querySelector('[data-st-overlay-el]');
      if (el) gsap.set(el, { opacity: 0 });
    }

    function getConfiguredYValue(section, mode, config) {
      if (mode === 'reveal') return getYValue(section, config.revealY);
      if (mode === 'parallax') return getYValue(section, config.parallaxY);
      return 0;
    }

    function isMobileViewport(config) {
      return window.matchMedia('(max-width: ' + config.mobile.breakpoint + 'px)').matches;
    }

    function getMobileStrategy(config) {
      var allowed = ['same', 'disable', 'simplify'];
      return allowed.indexOf(config.mobile.strategy) > -1 ? config.mobile.strategy : DEFAULT_CONFIG.mobile.strategy;
    }

    function hasYMotion(mode, y) { return mode === 'parallax' || (mode === 'reveal' && y !== 0); }

    function resolveTransition(mode, y, strategy, isMobile) {
      if (!isMobile || strategy === 'same' || !hasYMotion(mode, y)) return { mode: mode, y: y };
      if (strategy === 'disable') return { mode: 'none', y: 0 };
      if (mode === 'parallax') return { mode: 'pin', y: 0 };
      return { mode: mode, y: 0 };
    }

    var scope = isScope(scopeOrConfig) ? scopeOrConfig : document;
    var config = getConfig(isScope(scopeOrConfig) ? maybeConfig : scopeOrConfig);
    var mobileStrategy = getMobileStrategy(config);
    var isMobile = isMobileViewport(config);
    var sections = scope.querySelectorAll('[data-st-01]');

    sections.forEach(function (section) {
      var configuredMode = section.getAttribute('data-st-01') || 'parallax';
      var configuredY = getConfiguredYValue(section, configuredMode, config);
      var opacity = getOpacityValue(section);
      var resolved = resolveTransition(configuredMode, configuredY, mobileStrategy, isMobile);
      var mode = resolved.mode;
      var y = resolved.y;

      if (mode === 'none') { resetOverlay(section); return; }

      if (mode === 'reveal') {
        var previousSection = section.previousElementSibling;
        if (!previousSection) return;

        gsap.set(previousSection, { zIndex: 1 });
        gsap.set(section, { position: 'sticky', bottom: 0, zIndex: 0 });

        if (opacity === null) resetOverlay(section);
        if (y === 0 && opacity === null) return;

        var timeline = gsap.timeline({
          scrollTrigger: {
            trigger: previousSection,
            start: 'bottom bottom',
            end: function () { return '+=' + section.offsetHeight; },
            scrub: true
          }
        });

        if (y !== 0) timeline.fromTo(section, { y: y }, { y: 0, ease: 'none', force3D: true }, 0);

        if (opacity !== null) {
          var ov = getOverlayElement(section, getOverlayColor(section, config.overlayColor));
          gsap.set(ov, { opacity: opacity });
          timeline.to(ov, { opacity: 0, ease: 'none' }, 0);
        }
        return;
      }

      var nextSection = section.nextElementSibling;
      if (!nextSection) return;

      // 모바일 : 고정(pin) 전환은 iOS 에서 고정 ↔ 해제 순간 화면이 튀거나 다음 섹션과 겹쳐 보여 쓰지 않음 (그냥 이어서 스크롤)
      if (mode === 'pin' && isMobile) { resetOverlay(section); return; }

      if (mode === 'pin') {
        ScrollTrigger.create({
          trigger: nextSection,
          start: 'top bottom',
          end: 'top top',
          pin: section,
          pinSpacing: false
        });

        if (configuredMode === 'parallax' && opacity !== null) {
          var ov2 = getOverlayElement(section, getOverlayColor(section, config.overlayColor));
          gsap.timeline({
            scrollTrigger: { trigger: nextSection, start: 'top bottom', end: 'top top', scrub: true }
          }).to(ov2, { opacity: opacity, ease: 'none' }, 0);
          return;
        }
        resetOverlay(section);

        // 확장 : 다음 섹션이 올라오는 동안 고정된 섹션(또는 [data-st-target])을 작아지게 / 투명하게
        //   data-st-scale="0.8" (목표 크기 배율) · data-st-fade="0.5" (목표 투명도)
        var scaleTo = parseFloat(section.dataset.stScale || '');
        var fadeTo = parseFloat(section.dataset.stFade || '');
        if (!isNaN(scaleTo) || !isNaN(fadeTo)) {
          var target = section.querySelector('[data-st-target]') || section;
          var vars = { ease: 'none', transformOrigin: '50% 50%' };
          if (!isNaN(scaleTo)) vars.scale = scaleTo;
          if (!isNaN(fadeTo)) vars.opacity = fadeTo;
          gsap.fromTo(target, { scale: 1, opacity: 1 }, Object.assign({}, vars, {
            scrollTrigger: { trigger: nextSection, start: 'top bottom', end: 'top top', scrub: true }
          }));
        }
        return;
      }

      var scrollTrigger = { trigger: nextSection, start: 'top bottom', end: 'top top', scrub: true };
      var tween = { y: y, ease: 'none', force3D: true };

      if (opacity === null) {
        resetOverlay(section);
        gsap.to(section, Object.assign({}, tween, { scrollTrigger: scrollTrigger }));
        return;
      }

      var ov3 = getOverlayElement(section, getOverlayColor(section, config.overlayColor));
      gsap.timeline({ scrollTrigger: scrollTrigger })
        .to(section, tween, 0)
        .to(ov3, { opacity: opacity, ease: 'none' }, 0);
    });
  }

  window.sectionTransition01 = sectionTransition01;

  // 동작 줄이기 설정에서는 전환 효과를 쓰지 않음
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('DOMContentLoaded', function () { sectionTransition01(); });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
