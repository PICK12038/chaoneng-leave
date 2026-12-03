/**
 * 动效工具层（零依赖，高容错）
 * 全部遵循：reduced-motion 降级、rAF 兜底、失败不影响内容
 */
(function (global) {
  'use strict';

  /* 铁律 2：统一读取减少动效偏好，且能响应系统变化 */
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reducedFlag = mq ? mq.matches : false;
  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function (e) {
      reducedFlag = e.matches;
    });
  }

  function reduced() {
    if (document.documentElement.classList.contains('no-motion')) return true;
    return reducedFlag;
  }

  /* ---------- 数字滚动 ---------- */
  function countTo(el, target, duration) {
    if (!el) return;
    var to = Number(target) || 0;
    // 铁律 5：不支持 rAF 或减少动效 → 直接写终值
    if (reduced() || !window.requestAnimationFrame) {
      el.textContent = String(to);
      return;
    }
    var from = Number(el.textContent) || 0;
    if (from === to) return;
    var dur = duration || 600;
    var t0 = 0;
    function tick(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      // easeOutCubic
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(to);
    }
    requestAnimationFrame(tick);
  }

  /* 给某个容器里的统计数字做滚动（会先记住旧值） */
  function animateStats(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('[data-count]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var target = Number(el.getAttribute('data-count')) || 0;
      var shown = Number(el.textContent);
      if (!isNaN(shown) && shown !== target) {
        countTo(el, target, 520);
        el.classList.add('bump');
        (function (n) {
          setTimeout(function () {
            n.classList.remove('bump');
          }, 320);
        })(el);
      }
    }
  }

  /* ---------- 表格行错峰淡入 ---------- */
  function animateRows(tbody) {
    if (!tbody) return;
    if (reduced()) return;
    tbody.classList.add('fx-row-in');
    // 动画结束后移除 class，避免后续重绘重复播放
    setTimeout(function () {
      tbody.classList.remove('fx-row-in');
    }, 700);
  }

  /* ---------- 视图切换淡入 ---------- */
  function animateView(el) {
    if (!el || reduced()) return;
    el.classList.add('fx-view-in');
    setTimeout(function () {
      el.classList.remove('fx-view-in');
    }, 320);
  }

  /* ---------- 手动开关（尊重用户选择，存 localStorage） ---------- */
  function bindMotionToggle(key) {
    var k = key || 'chaoneng-no-motion';
    try {
      if (localStorage.getItem(k) === '1') document.documentElement.classList.add('no-motion');
    } catch (e) {}
    return {
      isOff: function () {
        return document.documentElement.classList.contains('no-motion');
      },
      toggle: function () {
        var off = document.documentElement.classList.toggle('no-motion');
        try {
          localStorage.setItem(k, off ? '1' : '0');
        } catch (e) {}
        return off;
      },
    };
  }

  global.Motion = {
    reduced: reduced,
    countTo: countTo,
    animateStats: animateStats,
    animateRows: animateRows,
    animateView: animateView,
    bindMotionToggle: bindMotionToggle,
  };
})(window);
