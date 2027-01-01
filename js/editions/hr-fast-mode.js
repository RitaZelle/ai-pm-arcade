(function (global) {
  'use strict';

  var RESUME = global.AIPM_RESUME;
  var W = global.AIPM_WIDGETS;

  function mount(container) {
    var p = RESUME.profile;

    container.innerHTML =
      '<div class="hr-fast-view">' +
      '  <div class="hr-header">' +
      '    <div style="font-family:var(--font-mono);font-size:10.5px;color:#e54826;font-weight:700;letter-spacing:0.06em">RESUME BRIEF · 30S READ</div>' +
      '    <h1 style="margin:4px 0 2px;font-size:24px;letter-spacing:-0.02em">' + W.escapeHtml(p.name) + '</h1>' +
      '    <div style="font-size:13px;color:#57534e;margin-bottom:10px">' + W.escapeHtml(p.title) + '</div>' +
      '    <p style="font-size:12.5px;line-height:1.6;color:#292524;margin:0 0 12px">' + W.escapeHtml(p.summary) + '</p>' +
      '    <div id="hr-contact-slot"></div>' +
      '    <div class="hr-metrics-grid">' +
      RESUME.heroStats
        .map(function (st) {
          return (
            '<div class="hr-metric-card">' +
            '  <div style="font-size:19px;font-weight:800;font-family:var(--font-mono)">' + (st.prefix || '') + st.value + (st.suffix || '') + '</div>' +
            '  <div style="font-size:11.5px;font-weight:700;margin-top:2px">' + W.escapeHtml(st.label) + '</div>' +
            '  <div style="font-size:10.5px;color:#78716c;margin-top:1px">' + W.escapeHtml(st.sub) + '</div>' +
            '</div>'
          );
        })
        .join('') +
      '    </div>' +
      '  </div>' +
      '  <section class="hr-section">' +
      '    <h3>01 / Experience</h3>' +
      RESUME.experiences
        .map(function (exp) {
          return (
            '<div style="margin-bottom:14px">' +
            '  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">' +
            '    <strong style="font-size:13.5px">' + W.escapeHtml(exp.company) + ' · ' + W.escapeHtml(exp.role) + '</strong>' +
            '    <span style="font-size:11px;font-family:var(--font-mono);color:#78716c;white-space:nowrap">' + W.escapeHtml(exp.period) + '</span>' +
            '  </div>' +
            '  <p style="font-size:12px;color:#44403c;line-height:1.55;margin:4px 0 8px">' + W.escapeHtml(exp.overview) + '</p>' +
            exp.projects
              .map(function (pr) {
                return (
                  '<div style="margin-top:6px;padding:9px 10px;background:#f4f2ed;border-radius:8px">' +
                  '  <div style="font-size:12px;font-weight:700">' + W.escapeHtml(pr.name) + '</div>' +
                  '  <div style="font-size:11.5px;color:#44403c;margin-top:3px;line-height:1.5">' + W.escapeHtml(pr.action) + '</div>' +
                  '  <div style="font-size:11px;font-weight:700;color:#e54826;margin-top:4px;font-family:var(--font-mono)">' + W.escapeHtml(pr.metrics.join(' / ')) + '</div>' +
                  '</div>'
                );
              })
              .join('') +
            '</div>'
          );
        })
        .join('') +
      '  </section>' +
      '  <section class="hr-section">' +
      '    <h3>02 / Education</h3>' +
      RESUME.education
        .map(function (edu) {
          return (
            '<div style="margin-bottom:8px;display:flex;justify-content:space-between;gap:8px">' +
            '  <div><strong style="font-size:13px">' + W.escapeHtml(edu.school) + '</strong><div style="font-size:12px;color:#57534e">' + W.escapeHtml(edu.degree) + '</div></div>' +
            '  <div style="text-align:right;font-family:var(--font-mono);font-size:11px"><strong>' + W.escapeHtml(edu.rank) + '</strong><div style="color:#78716c">' + W.escapeHtml(edu.period) + '</div></div>' +
            '</div>'
          );
        })
        .join('') +
      '  </section>' +
      '  <section class="hr-section">' +
      '    <h3>03 / Stack & Honors</h3>' +
      RESUME.skills
        .map(function (sk) {
          return '<div style="font-size:12px;margin-bottom:5px"><strong>' + W.escapeHtml(sk.category) + ': </strong>' + W.escapeHtml(sk.items.join(', ')) + '</div>';
        })
        .join('') +
      '    <div style="font-size:11.5px;color:#57534e;margin-top:8px">' + W.escapeHtml(RESUME.awards.join(' / ')) + '</div>' +
      '  </section>' +
      '</div>';

    W.mountContactBar(container.querySelector('#hr-contact-slot'), 'paper');
  }

  global.AIPM_HR_MODE = { mount: mount };
})(window);
