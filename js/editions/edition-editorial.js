(function (global) {
  'use strict';

  var RESUME = global.AIPM_RESUME;
  var W = global.AIPM_WIDGETS;

  function mount(container) {
    var p = RESUME.profile;

    // State
    var timelineSec = 12;
    var privacyStrict = true;
    var scenIdx = 0;
    var curtainPct = 52;
    var granIdx = 0;
    var quizPicked = null;
    var sydneyAfter = true;

    var keyFrames = [
      { sec: 12, label: '透明悬浮窗覆盖', detail: '18% 屏幕区域遮挡 · 传统截屏盲区', risk: 94, kind: 'cheat' },
      { sec: 24, label: '外部 AI 工具唤起', detail: '抽帧捕获切屏输入题干特征', risk: 97, kind: 'cheat' },
      { sec: 34, label: 'iOS 灵动岛截图', detail: '快捷指令自动化连拍信号', risk: 91, kind: 'cheat' },
      { sec: 41, label: '系统白名单计算器', detail: '合法考场辅助工具 · 零打扰放行', risk: 8, kind: 'safe' }
    ];

    function getNearestFrame(sec) {
      var best = null;
      var bestDist = 999;
      keyFrames.forEach(function (kf) {
        var d = Math.abs(kf.sec - sec);
        if (d < bestDist) {
          bestDist = d;
          best = kf;
        }
      });
      if (bestDist <= 4) return best;
      return { sec: sec, label: '常规作答画面', detail: '端侧抽帧正常 · 保持低功耗脱敏监听', risk: 3, kind: 'normal' };
    }

    var curtainStage = null;
    var dragging = false;

    function updateCurtain(pct) {
      curtainPct = Math.max(8, Math.min(92, pct));
      var beforeLayer = container.querySelector('#ed-before-layer');
      var divider = container.querySelector('#ed-curtain-div');
      var range = container.querySelector('#ed-curtain-range');
      if (beforeLayer) beforeLayer.style.clipPath = 'inset(0 ' + (100 - curtainPct) + '% 0 0)';
      if (divider) divider.style.left = curtainPct + '%';
      if (range) range.value = curtainPct;
    }

    function onCurtainMove(e) {
      if (!dragging || !curtainStage) return;
      var rect = curtainStage.getBoundingClientRect();
      updateCurtain(Math.round(((e.clientX - rect.left) / rect.width) * 100));
    }

    function onCurtainUp() {
      dragging = false;
    }

    window.addEventListener('pointermove', onCurtainMove);
    window.addEventListener('pointerup', onCurtainUp);

    function render() {
      var kf = getNearestFrame(timelineSec);
      var sc = RESUME.labs.promptBoundary.scenarios[scenIdx];
      var gran = RESUME.labs.knowledgeGraph.granularities[granIdx];

      var ticksHtml = '';
      for (var t = 0; t <= 45; t += 1) {
        var isHot = t === 12 || t === 24 || t === 34;
        ticksHtml += '<span class="ed-tick ' + (isHot ? 'hot' : '') + '"></span>';
      }

      container.innerHTML =
        '<div class="edition-editorial">' +
        '  <div class="ed-grain"></div>' +
        '  <div class="ed-wrap">' +
        '    <header class="ed-masthead">' +
        '      <div class="ed-meta-row"><span>AI PM · INTERACTIVE</span><span>PORTFOLIO ISSUE 02</span></div>' +
        '      <h1 class="ed-title">' + W.escapeHtml(p.name) + '</h1>' +
        '      <p class="ed-subtitle">' + W.escapeHtml(p.title) + ' · CS 硕 Top 10%</p>' +
        '      <p class="ed-lead">用可触摸的产品装置代替枯燥文字：拖动下方时间轴、对比幕帘与机械开关，直接检验 AI 产品方法论。</p>' +
        '      <div id="ed-contact-slot"></div>' +
        '      <div class="ed-stat-grid">' +
        RESUME.heroStats
          .map(function (st) {
            return (
              '<div class="ed-stat-cell">' +
              '  <div class="ed-stat-val">' + (st.prefix || '') + st.value + '<em>' + (st.suffix || '') + '</em></div>' +
              '  <div class="ed-stat-lbl">' + W.escapeHtml(st.label) + '</div>' +
              '</div>'
            );
          })
          .join('') +
        '      </div>' +
        '    </header>' +

        // Instrument 01: Scrubbable Exam Timeline
        '    <section class="ed-section">' +
        '      <div class="ed-sec-head"><h2 class="ed-sec-title">录屏抽帧 · 监考时间轴</h2><span class="ed-sec-idx">01 / PROCTOR</span></div>' +
        '      <p class="ed-sec-caption">左右拖动红色时间轴游标，体验 16 所高校考试季「录屏抽帧 + 隐私脱敏」识别逻辑。</p>' +
        '      <div class="ed-timeline-box">' +
        '        <div class="ed-monitor">' +
        '          <div class="ed-mon-top"><span class="ed-mon-rec" id="ed-mon-time">REC 00:' + String(timelineSec).padStart(2, '0') + '</span><span id="ed-mon-risk">RISK ' + kf.risk + '%</span></div>' +
        '          <div class="ed-mon-target ' + (kf.kind === 'cheat' ? 'flagged' : kf.kind === 'safe' ? 'safe' : '') + '" id="ed-mon-box">' +
        '            <div style="font-size:13px;font-weight:700" id="ed-mon-label">' + W.escapeHtml(kf.label) + '</div>' +
        '            <div style="font-size:10.5px;color:#a8a29e;margin-top:2px" id="ed-mon-detail">' + W.escapeHtml(kf.detail) + '</div>' +
        '          </div>' +
        '          <div class="ed-mon-top"><span>' + (privacyStrict ? '端侧脱敏：仅上报特征向量' : '严格风控模式') + '</span><span>急修响应 -40%</span></div>' +
        '        </div>' +
        '        <div class="ed-filmstrip">' +
        '          <div class="ed-ticks">' + ticksHtml + '</div>' +
        '          <input type="range" min="0" max="45" value="' + timelineSec + '" class="ed-scrubber" id="ed-scrubber">' +
        '        </div>' +
        '        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px">' +
        '          <span style="font-family:var(--font-mono);font-size:10px;color:#a8a29e">红标刻度 = 异常帧 (12s / 24s / 34s)</span>' +
        '          <button type="button" class="ed-line-tab" style="color:#f4f2ed;border-color:#52525b" id="ed-priv-btn">' + (privacyStrict ? '隐私脱敏 ON' : '严控阈值') + '</button>' +
        '        </div>' +
        '      </div>' +
        '    </section>' +

        // Instrument 02: Draggable Split-Curtain Comparator
        '    <section class="ed-section">' +
        '      <div class="ed-sec-head"><h2 class="ed-sec-title">学情识别 · Prompt 边界幕帘</h2><span class="ed-sec-idx">02 / PROMPT +15%</span></div>' +
        '      <p class="ed-sec-caption">拖动中间红色分割线，直观对比 3 轮异常边界迭代前后的识别框收敛效果（落地 200+ 高校）。</p>' +
        '      <div class="ed-tabs-line">' +
        RESUME.labs.promptBoundary.scenarios
          .map(function (s, idx) {
            return '<button type="button" class="ed-line-tab ' + (idx === scenIdx ? 'active' : '') + '" data-scen="' + idx + '">' + W.escapeHtml(s.label) + '</button>';
          })
          .join('') +
        '      </div>' +
        '      <div class="ed-curtain-stage" id="ed-curtain-stage">' +
        '        <div class="ed-curtain-layer ed-layer-after">' +
        '          <div class="ed-meta-row"><span>BOUNDARY v3</span><span style="color:#0057ff;font-weight:700">ACC ' + sc.afterAcc + '</span></div>' +
        '          <div class="ed-bbox-sim"><div class="ed-bbox tight">LOCKED · ' + W.escapeHtml(sc.label) + '</div></div>' +
        '          <div style="font-size:11px;color:#44403c">' + W.escapeHtml(sc.promptRule) + '</div>' +
        '        </div>' +
        '        <div class="ed-curtain-layer ed-layer-before" id="ed-before-layer" style="clip-path:inset(0 ' + (100 - curtainPct) + '% 0 0)">' +
        '          <div class="ed-meta-row"><span>RAW MODEL</span><span style="color:#e54826;font-weight:700">ACC ' + sc.beforeAcc + '</span></div>' +
        '          <div class="ed-bbox-sim"><div class="ed-bbox loose">DRIFT · 误报离座</div></div>' +
        '          <div style="font-size:11px;color:#d6d3d1">' + W.escapeHtml(sc.beforeIssue) + '</div>' +
        '        </div>' +
        '        <div class="ed-curtain-divider" id="ed-curtain-div" style="left:' + curtainPct + '%"><div class="ed-curtain-knob">↔</div></div>' +
        '      </div>' +
        '      <input type="range" min="8" max="92" value="' + curtainPct + '" id="ed-curtain-range" style="width:100%;margin-top:8px;accent-color:#111111">' +
        '    </section>' +

        // Instrument 03: Knowledge Graph Granularity Switch
        '    <section class="ed-section">' +
        '      <div class="ed-sec-head"><h2 class="ed-sec-title">视频 → 知识图谱 → 出题</h2><span class="ed-sec-idx">03 / GRAPH</span></div>' +
        '      <p class="ed-sec-caption">切换提取粒度，实时重构树状知识节点与验证考题（替代教师 4-6 小时手工建图）。</p>' +
        '      <div class="ed-tabs-line">' +
        RESUME.labs.knowledgeGraph.granularities
          .map(function (g, idx) {
            return '<button type="button" class="ed-line-tab ' + (idx === granIdx ? 'active' : '') + '" data-gran="' + idx + '">' + W.escapeHtml(g.label) + '</button>';
          })
          .join('') +
        '      </div>' +
        '      <div class="ed-graph-box">' +
        gran.nodes
          .map(function (n, ni) {
            return (
              '<div class="ed-graph-node" style="animation-delay:' + (ni * 0.06) + 's">' +
              '  <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700"><span>' + W.escapeHtml(n.title) + '</span><span style="font-family:var(--font-mono);font-size:11px;color:#0057ff">' + W.escapeHtml(n.weight) + '</span></div>' +
              '  <div style="font-size:11px;color:#57534e;margin-top:2px">' + W.escapeHtml(n.children.join('  /  ')) + '</div>' +
              '</div>'
            );
          })
          .join('') +
        '        <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(17,17,17,0.12)">' +
        '          <div style="font-size:12px;font-weight:700">' + W.escapeHtml(gran.quiz.question) + '</div>' +
        gran.quiz.options
          .map(function (opt, oi) {
            var cls = '';
            if (quizPicked !== null) {
              if (oi === gran.quiz.answerIndex) cls = 'ok';
              else if (oi === quizPicked) cls = 'bad';
            }
            return '<button type="button" class="ed-quiz-btn ' + cls + '" data-qopt="' + oi + '">' + W.escapeHtml(opt) + '</button>';
          })
          .join('') +
        '        </div>' +
        '      </div>' +
        '    </section>' +

        // Instrument 04: Sydney Mechanical Split-Flap
        '    <section class="ed-section">' +
        '      <div class="ed-sec-head"><h2 class="ed-sec-title">海外 0→1 机械翻牌看板</h2><span class="ed-sec-idx">04 / OVERSEAS</span></div>' +
        '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
        '        <span style="font-size:12px;color:#57534e">海外制造企业全英文独立主导</span>' +
        '        <button type="button" class="ed-line-tab active" id="ed-flap-toggle">' + (sydneyAfter ? '上线后 AFTER' : '改造前 BEFORE') + '</button>' +
        '      </div>' +
        '      <div class="ed-flap-board" id="ed-flap-board">' +
        '        <div class="ed-flap-tile ' + (sydneyAfter ? 'after' : '') + '"><div class="ed-flap-num">' + (sydneyAfter ? '0.1S' : '4.0H') + '</div><div class="ed-flap-lbl">咨询响应</div></div>' +
        '        <div class="ed-flap-tile ' + (sydneyAfter ? 'after' : '') + '"><div class="ed-flap-num">' + (sydneyAfter ? '+40%' : 'BASE') + '</div><div class="ed-flap-lbl">线上咨询量</div></div>' +
        '        <div class="ed-flap-tile ' + (sydneyAfter ? 'after' : '') + '"><div class="ed-flap-num">' + (sydneyAfter ? '-70%' : '100%') + '</div><div class="ed-flap-lbl">查单耗时</div></div>' +
        '      </div>' +
        '    </section>' +

        '    <footer class="ed-colophon">' +
        '      <div><strong>EDUCATION:</strong> 海外高校 CS 硕 Top 10% · 国内财经高校 CS 金融信息 Top 5%</div>' +
        '      <div style="margin-top:4px"><strong>STACK:</strong> Cursor / ChatGPT / Figma / React / Next.js / Python / AWS</div>' +
        '    </footer>' +
        '  </div>' +
        '</div>';

      W.mountContactBar(container.querySelector('#ed-contact-slot'), 'paper');

      // Scrubbable Exam Timeline (in-place DOM update)
      var scrubber = container.querySelector('#ed-scrubber');
      scrubber.addEventListener('input', function (e) {
        timelineSec = Number(e.target.value);
        var next = getNearestFrame(timelineSec);
        container.querySelector('#ed-mon-time').textContent = 'REC 00:' + String(timelineSec).padStart(2, '0');
        container.querySelector('#ed-mon-risk').textContent = 'RISK ' + next.risk + '%';
        container.querySelector('#ed-mon-label').textContent = next.label;
        container.querySelector('#ed-mon-detail').textContent = next.detail;
        var box = container.querySelector('#ed-mon-box');
        box.className = 'ed-mon-target ' + (next.kind === 'cheat' ? 'flagged' : next.kind === 'safe' ? 'safe' : '');
      });

      container.querySelector('#ed-priv-btn').addEventListener('click', function () {
        privacyStrict = !privacyStrict;
        render();
      });

      container.querySelector('#ed-curtain-range').addEventListener('input', function (e) {
        updateCurtain(Number(e.target.value));
      });

      curtainStage = container.querySelector('#ed-curtain-stage');
      curtainStage.addEventListener('pointerdown', function (e) {
        dragging = true;
        var rect = curtainStage.getBoundingClientRect();
        updateCurtain(Math.round(((e.clientX - rect.left) / rect.width) * 100));
      });

      container.querySelectorAll('[data-scen]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          scenIdx = Number(btn.getAttribute('data-scen'));
          render();
        });
      });

      container.querySelectorAll('[data-gran]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          granIdx = Number(btn.getAttribute('data-gran'));
          quizPicked = null;
          render();
        });
      });

      container.querySelectorAll('[data-qopt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          quizPicked = Number(btn.getAttribute('data-qopt'));
          render();
        });
      });

      container.querySelector('#ed-flap-toggle').addEventListener('click', function () {
        sydneyAfter = !sydneyAfter;
        render();
        container.querySelectorAll('.ed-flap-tile').forEach(function (tile) {
          tile.classList.add('flipped');
        });
      });
    }

    render();

    return {
      destroy: function () {
        window.removeEventListener('pointermove', onCurtainMove);
        window.removeEventListener('pointerup', onCurtainUp);
      }
    };
  }

  global.AIPM_EDITION_EDITORIAL = { mount: mount };
})(window);
