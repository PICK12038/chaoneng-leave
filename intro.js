/**
 * 开场动画 · 高容错实现
 * 容错：可跳过 / 硬超时 / reduced-motion / 无 JS 兜底 / 当天只看一次
 */
(function () {
  'use strict';

  var KEY = 'chaoneng-intro-date';

  // 当天已经播放过就不再播（老师经常刷新页面，不能每次都看 3 秒动画）
  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  try {
    if (localStorage.getItem(KEY) === today()) return;
    localStorage.setItem(KEY, today());
  } catch (e) {}

  // 延迟到 DOM 就绪后插入，避免阻塞首屏
  function start() {
    var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
      document.documentElement.classList.contains('no-motion');

    var intro = document.createElement('div');
    intro.className = 'intro';
    intro.innerHTML =
      '<div class="aurora"><i></i><i></i><i></i></div>' +
      '<div class="dots"><i></i><i></i><i></i><i></i></div>' +
      '<div class="core">' +
        '<svg class="logo-svg" viewBox="0 0 120 120" aria-hidden="true">' +
          '<defs><linearGradient id="introGrad" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#7c83ff"/><stop offset="1" stop-color="#22d3b6"/>' +
          '</linearGradient></defs>' +
          '<circle cx="60" cy="60" r="46"/>' +
          '<circle cx="60" cy="60" r="34" stroke-dasharray="220" stroke-dashoffset="220"/>' +
          '<path d="M42 60 L55 73 L80 46"/>' +
          '<rect x="50" y="14" width="20" height="6" rx="3"/>' +
        '</svg>' +
        '<div class="title"><span>周</span><span>末</span><span>请</span><span>假</span></div>' +
        '<div class="subtitle">WEEKEND LEAVE · 超能班</div>' +
        '<div class="progress-wrap">' +
          '<div class="bar"><i></i></div>' +
          '<div class="pct" id="introPct">正在打开请假台…</div>' +
        '</div>' +
      '</div>' +
      '<button class="skip" id="introSkip" type="button">跳过动画 ⏭</button>';

    document.body.appendChild(intro);

    var done = false;
    var closeTimer = null, hardTimer = null, raf = null;

    function finish() {
      if (done) return;
      done = true;
      clearTimeout(closeTimer);
      clearTimeout(hardTimer);
      if (raf) cancelAnimationFrame(raf);
      intro.classList.add('closing');
      // 幕布退场后从 DOM 移除，绝不吞点击
      setTimeout(function () {
        if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      }, 820);
    }

    // 进度百分比（纯展示，无 rAF 也不影响关闭）
    var pct = intro.querySelector('#introPct');
    var startTs = null;
    function tick(ts) {
      if (startTs === null) startTs = ts;
      var p = Math.min((ts - startTs) / 2100, 1);
      if (pct) pct.textContent = p < 1 ? '正在打开请假台… ' + Math.round(p * 100) + '%' : '准备完成 ✓';
      if (p < 1) raf = requestAnimationFrame(tick);
    }
    if (!reduce && window.requestAnimationFrame) raf = requestAnimationFrame(tick);

    closeTimer = setTimeout(finish, 2600);   // 正常收尾
    hardTimer = setTimeout(finish, 4500);    // 硬超时兜底：异常也必定移除

    intro.querySelector('#introSkip').addEventListener('click', finish);
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        document.removeEventListener('keydown', onKey);
        finish();
      }
    });

    if (reduce) finish(); // 减少动效：立即收起
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
