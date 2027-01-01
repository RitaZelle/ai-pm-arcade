(function (global) {
  'use strict';

  var currentEdition = 'handheld';
  var isHrMode = false;
  var isFullBleed = false;
  var activeController = null;

  function renderCurrent() {
    if (activeController && typeof activeController.destroy === 'function') {
      activeController.destroy();
      activeController = null;
    }

    var mountEl = document.getElementById('app-mount');
    var shell = document.getElementById('phone-shell');
    if (!mountEl) return;

    if (shell) shell.scrollTop = 0;
    window.scrollTo(0, 0);

    if (isHrMode) {
      activeController = global.AIPM_HR_MODE.mount(mountEl);
    } else if (currentEdition === 'handheld') {
      activeController = global.AIPM_EDITION_HANDHELD.mount(mountEl);
    } else if (currentEdition === 'editorial') {
      activeController = global.AIPM_EDITION_EDITORIAL.mount(mountEl);
    }

    syncUI();
  }

  function syncUI() {
    document.querySelectorAll('.switcher-pill').forEach(function (btn) {
      var ed = btn.getAttribute('data-edition');
      btn.classList.toggle('active', !isHrMode && ed === currentEdition);
    });

    document.querySelectorAll('.guide-edition-card').forEach(function (card) {
      var ed = card.getAttribute('data-edition');
      card.classList.toggle('active', !isHrMode && ed === currentEdition);
    });

    var hrBtn = document.getElementById('hr-toggle');
    if (hrBtn) {
      hrBtn.classList.toggle('active', isHrMode);
      hrBtn.textContent = isHrMode ? '退出速览' : 'HR 30s 速览';
    }

    var frameBtn = document.getElementById('frame-toggle');
    var stageOuter = document.getElementById('stage-outer');
    if (stageOuter) {
      stageOuter.classList.toggle('full-bleed', isFullBleed);
    }
    if (frameBtn) {
      frameBtn.textContent = isFullBleed ? '手机框' : '全屏';
    }
  }

  function init() {
    var hash = (window.location.hash || '').replace('#', '').toLowerCase();
    if (hash === 'handheld' || hash === 'editorial') {
      currentEdition = hash;
    }

    document.querySelectorAll('.switcher-pill, .guide-edition-card').forEach(function (el) {
      el.addEventListener('click', function () {
        isHrMode = false;
        currentEdition = el.getAttribute('data-edition');
        window.location.hash = currentEdition;
        renderCurrent();
      });
    });

    var hrBtn = document.getElementById('hr-toggle');
    if (hrBtn) {
      hrBtn.addEventListener('click', function () {
        isHrMode = !isHrMode;
        renderCurrent();
      });
    }

    var frameBtn = document.getElementById('frame-toggle');
    if (frameBtn) {
      frameBtn.addEventListener('click', function () {
        isFullBleed = !isFullBleed;
        syncUI();
      });
    }

    renderCurrent();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
