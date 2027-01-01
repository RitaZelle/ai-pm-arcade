(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatInlineBold(text) {
    return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function showToast(msg) {
    var toast = document.getElementById('app-toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2200);
  }

  function mountContactBar(container, variant) {
    if (!container) return;
    var cls = variant || 'paper';
    container.innerHTML =
      '<div class="contact-bar">' +
      '<span class="contact-pill ' + cls + '">PORTFOLIO DEMO · 无个人隐私展示</span>' +
      '</div>';
  }

  global.AIPM_WIDGETS = {
    escapeHtml: escapeHtml,
    formatInlineBold: formatInlineBold,
    showToast: showToast,
    mountContactBar: mountContactBar
  };
})(window);
