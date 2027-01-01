(function (global) {
  'use strict';

  var RESUME = global.AIPM_RESUME;
  var W = global.AIPM_WIDGETS;

  function mount(container) {
    var sfxOn = true;
    var specOpen = false;
    var rafId = null;
    var audioCtx = null;

    var WORLD_W = 3060;
    var SCREEN_W = 720;
    var SCREEN_H = 440;
    var GROUND_Y = 356;

    var keys = { left: false, right: false };
    var player = {
      x: 90,
      y: GROUND_Y,
      vy: 0,
      vx: 0,
      facing: 1,
      walkPhase: 0,
      onGround: true,
      jumpsLeft: 2,
      dashTimer: 0,
      dashCooldown: 0,
      invuln: 0,
      squash: 1,
      afterimages: []
    };

    var camX = 0;
    var score = 0;
    var combo = 0;
    var comboTimer = 0;
    var cleared = { 0: false, 1: false, 2: false, 3: false };
    var tickerMsg = '二段跳 + 空中冲刺 · 踩扁Bug怪闯4关';
    var frameCount = 0;
    var hitShake = 0;
    var hitStop = 0;

    // Multi-tier Platforms & Moving Platforms & Springs
    var platforms = [
      { x: 180, y: 274, w: 120, h: 14 },
      { x: 350, y: 214, w: 120, h: 14 },
      { x: 520, y: 264, w: 110, h: 14 },
      // Sydney upper scaffolding
      { x: 740, y: 266, w: 130, h: 14 },
      { x: 910, y: 196, w: 150, h: 14 },
      // Moving bridge between Sydney and Proctor
      { x: 1170, y: 256, w: 100, h: 14, baseX: 1170, range: 65, speed: 0.035, phase: 0 },
      // Proctor arena side step
      { x: 1420, y: 262, w: 90, h: 14 },
      { x: 1730, y: 262, w: 90, h: 14 },
      // Boss Arena twin platforms
      { x: 2280, y: 260, w: 130, h: 14 },
      { x: 2640, y: 260, w: 130, h: 14 },
      { x: 2455, y: 184, w: 140, h: 14 }
    ];

    var springs = [
      { x: 645, y: GROUND_Y, bounce: 0, power: -16.8 },
      { x: 2210, y: GROUND_Y, bounce: 0, power: -16.4 },
      { x: 2810, y: GROUND_Y, bounce: 0, power: -16.4 }
    ];

    // Collectible Skill Coins
    var coins = [
      { x: 215, y: 240, label: 'C++', got: false },
      { x: 265, y: 240, label: 'PY', got: false },
      { x: 390, y: 178, label: 'ML', got: false },
      { x: 440, y: 178, label: 'AWS', got: false },
      { x: 565, y: 228, label: 'HCI', got: false },
      { x: 790, y: 230, label: 'SQL', got: false },
      { x: 960, y: 160, label: 'REACT', got: false },
      { x: 1020, y: 160, label: 'NEXT', got: false },
      { x: 1220, y: 218, label: 'EN', got: false },
      { x: 1960, y: 318, label: 'NLP', got: false },
      { x: 2040, y: 288, label: 'CURSOR', got: false },
      { x: 2120, y: 318, label: 'FIGMA', got: false }
    ];

    // Question Blocks (Stage 1)
    var blocks = [
      { x: 210, y: 168, w: 72, h: 40, hit: false, bump: 0, label: '本科 5%', sub: 'CS+金融' },
      { x: 374, y: 108, w: 76, h: 40, hit: false, bump: 0, label: '硕士 10%', sub: 'CS 硕士' }
    ];

    // Stompable Patrolling Enemies
    var enemies = [
      { x: 440, y: GROUND_Y, minX: 300, maxX: 590, vx: 1.5, alive: true, label: 'DDL怪' },
      { x: 850, y: GROUND_Y, minX: 730, maxX: 1050, vx: -1.8, alive: true, label: '4.0h延误' },
      { x: 1990, y: GROUND_Y, minX: 1890, maxX: 2160, vx: 2.0, alive: true, label: '4-6h手工' }
    ];

    // Stage 2: Sydney 2-step Blueprint + Conveyor
    var sydneyState = {
      blueprintX: 985,
      blueprintY: 158,
      hasBlueprint: false,
      leverX: 960,
      upgraded: false,
      beltOffset: 0,
      crates: [
        { offset: 0, label: '4.0h' },
        { offset: 88, label: '4.0h' },
        { offset: 176, label: '4.0h' }
      ]
    };

    // Stage 3: Proctor 12s Wave Arcade + Fever Mode
    var proctorGame = {
      x: 1620,
      active: false,
      done: false,
      timeLeft: 12,
      timerAccum: 0,
      spawnAccum: 0,
      drops: [],
      beamTimer: 0,
      beamX: 0,
      beamWide: false,
      hits: 0,
      fever: false
    };

    // Stage 4: 3-HP Bad-Case BOSS Battle
    var boss = {
      x: 2525,
      y: 122,
      hp: 3,
      maxHp: 3,
      accSteps: ['68%', '75%', '82%', '88% (+15%)'],
      active: false,
      defeated: false,
      hurtFlash: 0,
      shotCooldown: 90,
      waves: [],
      nodes: [
        { x: 2345, y: 220, label: '侧脸容错', active: true },
        { x: 2705, y: 220, label: '遮挡平滑', active: false },
        { x: 2525, y: 144, label: '暗光协议', active: false }
      ],
      laserBeam: null,
      graphProgress: 0
    };

    var popups = [];
    var particles = [];

    function playTone(freq, dur, wave, vol) {
      if (!sfxOn) return;
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var osc = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        osc.type = wave || 'square';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        g.gain.setValueAtTime(vol || 0.05, audioCtx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (dur || 0.09));
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + (dur || 0.09));
      } catch (e) {
        /* ignore */
      }
    }

    function addScore(pts, wx, wy, label, color) {
      combo += 1;
      comboTimer = 170;
      var mult = combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1;
      var gained = Math.round(pts * mult);
      score += gained;
      var text = label || '+' + gained + (mult > 1 ? ' x' + mult : '');
      popups.push({ x: wx, y: wy, text: text, color: color || '#FF4D00', life: 50 });
      syncBadges();
    }

    function addPopup(wx, wy, text, color) {
      popups.push({ x: wx, y: wy, text: text, color: color || '#141517', life: 48 });
    }

    function addBurst(wx, wy, color, count) {
      for (var i = 0; i < (count || 10); i++) {
        var ang = (Math.PI * 2 * i) / (count || 10) + Math.random() * 0.5;
        var spd = 2.2 + Math.random() * 4.2;
        particles.push({
          x: wx,
          y: wy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.5,
          life: 24 + Math.random() * 14,
          color: color || '#FF4D00'
        });
      }
    }

    function setTicker(msg) {
      tickerMsg = msg;
      var el = container.querySelector('#hh-ticker-text');
      if (el) el.textContent = msg;
    }

    function syncBadges() {
      var clearedNum = Object.keys(cleared).filter(function (k) {
        return cleared[k];
      }).length;
      var scoreEl = container.querySelector('#hh-score-val');
      if (scoreEl) {
        var cTag = combo >= 2 ? ' · x' + combo : '';
        scoreEl.textContent = 'PTS ' + String(score).padStart(4, '0') + ' · ' + clearedNum + '/4' + cTag;
      }

      var zoneIdx = player.x < 680 ? 0 : player.x < 1260 ? 1 : player.x < 1920 ? 2 : 3;
      container.querySelectorAll('.hh-warp-btn').forEach(function (btn) {
        var idx = Number(btn.getAttribute('data-zone'));
        btn.classList.toggle('active', idx === zoneIdx);
        btn.classList.toggle('cleared', !!cleared[idx]);
      });
    }

    function jump() {
      if (player.jumpsLeft > 0) {
        var isDouble = !player.onGround;
        player.vy = isDouble ? -11.4 : -13.0;
        player.onGround = false;
        player.jumpsLeft -= 1;
        player.squash = 1.24;
        if (isDouble) {
          addBurst(player.x, player.y - 6, '#0057FF', 6);
          playTone(490, 0.08, 'triangle');
        } else {
          playTone(340, 0.08, 'triangle');
        }
      }
    }

    function fireAction() {
      // 1. Near Boss Prompt Node
      if (boss.active && !boss.defeated) {
        for (var ni = 0; ni < boss.nodes.length; ni++) {
          var nd = boss.nodes[ni];
          if (nd.active && Math.abs(player.x - nd.x) < 58 && Math.abs(player.y - nd.y) < 75) {
            nd.active = false;
            boss.hp -= 1;
            boss.hurtFlash = 16;
            hitStop = 5;
            hitShake = 8;
            boss.laserBeam = { x1: nd.x, y1: nd.y - 16, x2: boss.x, y2: boss.y, life: 16 };
            playTone(760, 0.16, 'square');
            addBurst(boss.x, boss.y, '#0057FF', 14);
            addScore(100, boss.x, boss.y - 36, '准确率→' + boss.accSteps[3 - boss.hp], '#0057FF');

            if (boss.hp > 0) {
              boss.nodes[3 - boss.hp].active = true;
              setTicker('BOSS 剩余 ' + boss.hp + ' 格血 · 跳上平台击破下个规则!');
            } else {
              boss.defeated = true;
              boss.waves = [];
              cleared[3] = true;
              hitShake = 12;
              addBurst(boss.x, boss.y, '#FF4D00', 24);
              addScore(200, boss.x, boss.y - 54, '200+高校通关 S级!', '#FF4D00');
              playTone(920, 0.25, 'square');
              setTicker('全关制霸! 257/288需求 · 点下方看履历联系');
            }
            syncBadges();
            return;
          }
        }
      }

      // 2. Near Boss Arena Trigger
      if (Math.abs(player.x - boss.x) < 280 && !boss.active && !boss.defeated) {
        boss.active = true;
        playTone(540, 0.14, 'square');
        setTicker('BOSS战! 躲红波 · 上平台按ACT击破「侧脸容错」');
        return;
      }

      // 3. Near Proctor Zone
      if (Math.abs(player.x - proctorGame.x) < 210) {
        if (!proctorGame.active && !proctorGame.done) {
          proctorGame.active = true;
          proctorGame.timeLeft = 12;
          proctorGame.drops = [];
          proctorGame.hits = 0;
          playTone(560, 0.12, 'square');
          setTicker('监考12s保卫战! 跑位按ACT(或直接点)拦截作弊');
          return;
        }
        if (proctorGame.active) {
          proctorGame.beamTimer = 10;
          proctorGame.beamX = player.x;
          var hitRadius = proctorGame.fever ? 68 : 48;
          playTone(proctorGame.fever ? 920 : 760, 0.07, 'sawtooth');
          for (var di = proctorGame.drops.length - 1; di >= 0; di--) {
            var d = proctorGame.drops[di];
            if (Math.abs(d.x - player.x) < hitRadius) {
              if (d.cheat) {
                proctorGame.hits += 1;
                if (proctorGame.hits >= 4) proctorGame.fever = true;
                hitShake = 5;
                hitStop = 2;
                addBurst(d.x, d.y, '#FF4D00', 12);
                addScore(45, d.x, d.y - 16, null, '#FF4D00');
                playTone(880, 0.09, 'square');
              } else if (d.power) {
                proctorGame.fever = true;
                addBurst(d.x, d.y, '#0057FF', 14);
                addScore(60, d.x, d.y - 16, 'FEVER 宽激光!', '#0057FF');
                playTone(980, 0.14, 'triangle');
              } else {
                combo = 0;
                score = Math.max(0, score - 20);
                addPopup(d.x, d.y - 16, '误杀白名单 -20', '#141517');
                playTone(170, 0.15, 'sawtooth');
                syncBadges();
              }
              proctorGame.drops.splice(di, 1);
            }
          }
          return;
        }
      }

      // 4. Near Sydney Lever
      if (Math.abs(player.x - sydneyState.leverX) < 110 && player.onGround && !sydneyState.upgraded) {
        if (!sydneyState.hasBlueprint) {
          addPopup(player.x, player.y - 72, '先去上方拿蓝图钥匙!', '#FF4D00');
          setTicker('先跳上上方脚手架，踩扁4.0h怪拿蓝图钥匙');
          playClickError();
          return;
        }
        sydneyState.upgraded = true;
        sydneyState.crates.forEach(function (c) {
          c.label = '0.1s';
        });
        cleared[1] = true;
        hitShake = 7;
        hitStop = 4;
        playTone(680, 0.16, 'square');
        addBurst(sydneyState.leverX, GROUND_Y - 50, '#0057FF', 16);
        addScore(120, sydneyState.leverX, GROUND_Y - 95, '咨询+40% 查单-70%', '#0057FF');
        setTicker('02 海外 0→1 已打通! 借传送带冲刺去03区');
        syncBadges();
        return;
      }

      // 5. Air/Ground Dash!
      if (player.dashCooldown <= 0) {
        player.dashTimer = 11;
        player.dashCooldown = 28;
        player.vy = Math.min(player.vy, 0);
        playTone(420, 0.08, 'sawtooth');
        addBurst(player.x, player.y - 26, '#FF4D00', 6);
      } else {
        jump();
      }
    }

    function playClickError() {
      playTone(190, 0.12, 'sawtooth');
    }

    function warpToZone(z) {
      var targets = [90, 760, 1520, 2240];
      player.x = targets[z] || 90;
      player.y = GROUND_Y;
      player.vy = 0;
      player.vx = 0;
      player.onGround = true;
      player.jumpsLeft = 2;
      playTone(460, 0.08, 'triangle');
      var hints = [
        '01 学院区 · 二段跳顶砖块 + 踩扁DDL怪',
        '02 海外 0→1 · 上跳拿蓝图钥匙再扳开关',
        '03 监考考场 · 按ACT启动12s雷达保卫战',
        '04 智能BOSS · 躲红波上平台击破3条边界'
      ];
      setTicker(hints[z]);
      syncBadges();
    }

    function spawnDrop() {
      var pool = [
        { cheat: true, label: '悬浮窗' },
        { cheat: true, label: 'AI助手' },
        { cheat: true, label: '灵动岛截屏' },
        { cheat: false, label: '计算器' },
        { cheat: false, power: true, label: '合规盾' }
      ];
      var r = Math.random();
      var pick = r < 0.72 ? pool[Math.floor(Math.random() * 3)] : r < 0.9 ? pool[3] : pool[4];
      proctorGame.drops.push({
        x: proctorGame.x - 165 + Math.random() * 330,
        y: 56,
        vy: 1.55 + Math.random() * 1.15,
        cheat: !!pick.cheat,
        power: !!pick.power,
        label: pick.label
      });
    }

    function updatePhysics() {
      if (hitStop > 0) {
        hitStop -= 1;
        return;
      }

      frameCount += 1;
      if (hitShake > 0) hitShake -= 0.7;
      if (player.invuln > 0) player.invuln -= 1;
      if (player.dashCooldown > 0) player.dashCooldown -= 1;
      if (comboTimer > 0) {
        comboTimer -= 1;
        if (comboTimer === 0) {
          combo = 0;
          syncBadges();
        }
      }

      // Moving platform update
      platforms.forEach(function (pl) {
        if (pl.range) {
          pl.phase += pl.speed;
          pl.x = pl.baseX + Math.sin(pl.phase) * pl.range;
        }
      });

      // Horizontal + Dash movement
      if (player.dashTimer > 0) {
        player.dashTimer -= 1;
        player.vx = player.facing * 10.5;
        player.vy = 0;
        if (frameCount % 2 === 0) {
          player.afterimages.push({ x: player.x, y: player.y, facing: player.facing, life: 10 });
        }
      } else {
        var speed = 4.9;
        if (keys.left) {
          player.vx = -speed;
          player.facing = -1;
        } else if (keys.right) {
          player.vx = speed;
          player.facing = 1;
        } else {
          player.vx *= 0.72;
          if (Math.abs(player.vx) < 0.15) player.vx = 0;
        }
        player.vy += 0.65;
      }

      // Conveyor push if standing on upgraded Sydney belt
      if (
        sydneyState.upgraded &&
        player.onGround &&
        player.x > sydneyState.leverX - 130 &&
        player.x < sydneyState.leverX + 150
      ) {
        player.vx += 2.2;
      }

      var prevY = player.y;
      player.x = Math.max(36, Math.min(WORLD_W - 36, player.x + player.vx));
      player.y += player.vy;

      if (Math.abs(player.vx) > 0.4 && player.onGround) {
        player.walkPhase += 0.3;
      }

      // One-way platform landing
      var landedOnPlatform = false;
      if (player.vy >= 0) {
        for (var pi = 0; pi < platforms.length; pi++) {
          var pl = platforms[pi];
          if (
            player.x > pl.x - 10 &&
            player.x < pl.x + pl.w + 10 &&
            prevY <= pl.y + 4 &&
            player.y >= pl.y
          ) {
            player.y = pl.y;
            player.vy = 0;
            if (!player.onGround) player.squash = 0.78;
            player.onGround = true;
            player.jumpsLeft = 2;
            landedOnPlatform = true;
            break;
          }
        }
      }

      if (!landedOnPlatform && player.y >= GROUND_Y) {
        if (!player.onGround) player.squash = 0.76;
        player.y = GROUND_Y;
        player.vy = 0;
        player.onGround = true;
        player.jumpsLeft = 2;
      } else if (!landedOnPlatform && player.y < GROUND_Y) {
        player.onGround = false;
      }

      player.squash += (1 - player.squash) * 0.22;

      // Springs
      springs.forEach(function (sp) {
        if (sp.bounce > 0) sp.bounce -= 1;
        if (player.vy >= 0 && Math.abs(player.x - sp.x) < 24 && Math.abs(player.y - sp.y) < 18) {
          player.vy = sp.power;
          player.onGround = false;
          player.jumpsLeft = 1;
          player.squash = 1.3;
          sp.bounce = 12;
          playTone(540, 0.14, 'triangle');
          addBurst(sp.x, sp.y - 10, '#FF4D00', 8);
        }
      });

      // Collectible Coins
      coins.forEach(function (c, idx) {
        if (!c.got && Math.abs(player.x - c.x) < 26 && Math.abs(player.y - 28 - c.y) < 28) {
          c.got = true;
          playTone(520 + (idx % 6) * 65, 0.09, 'triangle');
          addBurst(c.x, c.y, '#0057FF', 7);
          addScore(25, c.x, c.y - 12, c.label + ' +25', '#0057FF');
        }
      });

      // Sydney Blueprint pickup
      if (
        !sydneyState.hasBlueprint &&
        Math.abs(player.x - sydneyState.blueprintX) < 30 &&
        Math.abs(player.y - 28 - sydneyState.blueprintY) < 30
      ) {
        sydneyState.hasBlueprint = true;
        playTone(780, 0.16, 'square');
        addBurst(sydneyState.blueprintX, sydneyState.blueprintY, '#FF4D00', 14);
        addScore(60, sydneyState.blueprintX, sydneyState.blueprintY - 16, '获得官网蓝图!', '#FF4D00');
        setTicker('拿到蓝图钥匙! 跳下去按 ACT 启动传送带');
      }

      // Question Blocks
      blocks.forEach(function (b) {
        if (b.bump > 0) b.bump -= 1;
        if (
          player.vy < 0 &&
          player.x > b.x - 16 &&
          player.x < b.x + b.w + 16 &&
          player.y - 54 <= b.y + b.h &&
          player.y - 54 >= b.y
        ) {
          player.vy = 2.5;
          b.bump = 10;
          if (!b.hit) {
            b.hit = true;
            hitStop = 3;
            hitShake = 5;
            playTone(740, 0.14, 'square');
            addBurst(b.x + b.w / 2, b.y, '#FF4D00', 12);
            addScore(60, b.x + b.w / 2, b.y - 16, b.label + ' ' + b.sub, '#141517');
            if (blocks.every(function (it) { return it.hit; })) {
              cleared[0] = true;
              setTicker('01 双优学历解锁! 前方跳台去 0→1 工坊');
              syncBadges();
            }
          } else {
            playTone(250, 0.06, 'triangle');
          }
        }
      });

      // Patrolling Enemies (Stomp vs Bump)
      enemies.forEach(function (en) {
        if (!en.alive) return;
        en.x += en.vx;
        if (en.x < en.minX || en.x > en.maxX) en.vx *= -1;

        if (Math.abs(player.x - en.x) < 28 && Math.abs(player.y - en.y) < 34) {
          if (player.vy > 0 && player.y - player.vy <= en.y - 14) {
            en.alive = false;
            player.vy = -10.5;
            player.jumpsLeft = 1;
            hitStop = 4;
            hitShake = 5;
            playTone(660, 0.12, 'square');
            addBurst(en.x, en.y - 14, '#FF4D00', 12);
            addScore(50, en.x, en.y - 26, '踩扁 ' + en.label + '!', '#FF4D00');
          } else if (player.dashTimer > 0) {
            en.alive = false;
            hitStop = 4;
            hitShake = 6;
            playTone(720, 0.12, 'square');
            addBurst(en.x, en.y - 14, '#0057FF', 12);
            addScore(60, en.x, en.y - 26, '冲刺击破 ' + en.label, '#0057FF');
          } else if (player.invuln <= 0) {
            player.invuln = 55;
            player.vy = -7;
            player.vx = (player.x < en.x ? -1 : 1) * 6;
            combo = 0;
            hitShake = 4;
            playTone(170, 0.14, 'sawtooth');
            addPopup(player.x, player.y - 54, '连击中断!', '#141517');
            syncBadges();
          }
        }
      });

      // Sydney Belt animation
      var beltSpeed = sydneyState.upgraded ? 2.8 : 0.45;
      sydneyState.beltOffset = (sydneyState.beltOffset + beltSpeed) % 24;
      sydneyState.crates.forEach(function (c) {
        c.offset = (c.offset + beltSpeed) % 250;
      });

      // Proctor Mini-Game
      if (proctorGame.beamTimer > 0) proctorGame.beamTimer -= 1;
      if (proctorGame.active) {
        proctorGame.timerAccum += 1;
        proctorGame.spawnAccum += 1;
        if (proctorGame.spawnAccum >= (proctorGame.fever ? 36 : 44)) {
          proctorGame.spawnAccum = 0;
          spawnDrop();
        }
        if (proctorGame.timerAccum >= 60) {
          proctorGame.timerAccum = 0;
          proctorGame.timeLeft -= 1;
          if (proctorGame.timeLeft <= 0) {
            proctorGame.active = false;
            proctorGame.done = true;
            cleared[2] = true;
            addScore(100, proctorGame.x, 140, '16所高校监考护航!', '#0057FF');
            playTone(860, 0.2, 'square');
            setTicker('03 监考通关 · 急修-40%! 前往右侧BOSS区');
            syncBadges();
          }
        }
        for (var di = proctorGame.drops.length - 1; di >= 0; di--) {
          var dr = proctorGame.drops[di];
          dr.y += dr.vy;
          if (dr.y >= GROUND_Y - 8) {
            if (!dr.cheat && !dr.power) {
              addScore(15, dr.x, GROUND_Y - 22, '合规放行 +15', '#0057FF');
            } else if (dr.cheat) {
              combo = 0;
              addPopup(dr.x, GROUND_Y - 20, '漏检!', '#FF4D00');
              syncBadges();
            }
            proctorGame.drops.splice(di, 1);
          }
        }
      }

      // Stage 4 Boss Fight
      if (boss.hurtFlash > 0) boss.hurtFlash -= 1;
      if (boss.laserBeam) {
        boss.laserBeam.life -= 1;
        if (boss.laserBeam.life <= 0) boss.laserBeam = null;
      }
      if (player.x > 2240 && !boss.active && !boss.defeated) {
        boss.active = true;
        setTicker('BOSS战! 躲红波 · 上平台按ACT击破「侧脸容错」');
      }
      if (boss.active && !boss.defeated) {
        boss.shotCooldown -= 1;
        if (boss.shotCooldown <= 0) {
          boss.shotCooldown = boss.hp === 1 ? 68 : 92;
          var dir = player.x < boss.x ? -1 : 1;
          var labels = ['侧脸误报', '遮挡丢帧', '暗光噪点'];
          boss.waves.push({
            x: boss.x,
            y: GROUND_Y - 18,
            vx: dir * (boss.hp === 1 ? 4.2 : 3.2),
            label: labels[Math.floor(Math.random() * labels.length)]
          });
          playTone(230, 0.08, 'sawtooth');
        }
        for (var wi = boss.waves.length - 1; wi >= 0; wi--) {
          var wv = boss.waves[wi];
          wv.x += wv.vx;
          if (Math.abs(player.x - wv.x) < 24 && Math.abs(player.y - wv.y) < 30 && player.dashTimer <= 0 && player.invuln <= 0) {
            player.invuln = 50;
            player.vy = -8;
            combo = 0;
            hitShake = 5;
            playTone(160, 0.14, 'sawtooth');
            addPopup(player.x, player.y - 54, 'BadCase命中!', '#FF4D00');
            syncBadges();
          }
          if (wv.x < 2180 || wv.x > 2940) boss.waves.splice(wi, 1);
        }
      }
      if (boss.defeated && boss.graphProgress < 1) {
        boss.graphProgress = Math.min(1, boss.graphProgress + 0.04);
      }

      // Afterimages, Particles, Popups
      for (var ai = player.afterimages.length - 1; ai >= 0; ai--) {
        player.afterimages[ai].life -= 1;
        if (player.afterimages[ai].life <= 0) player.afterimages.splice(ai, 1);
      }
      for (var pti = particles.length - 1; pti >= 0; pti--) {
        var pt = particles[pti];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.18;
        pt.life -= 1;
        if (pt.life <= 0) particles.splice(pti, 1);
      }
      for (var ui = popups.length - 1; ui >= 0; ui--) {
        var pu = popups[ui];
        pu.y -= 0.95;
        pu.life -= 1;
        if (pu.life <= 0) popups.splice(ui, 1);
      }

      var targetCam = Math.max(0, Math.min(WORLD_W - SCREEN_W, player.x - SCREEN_W * 0.36));
      camX += (targetCam - camX) * 0.16;
    }

    function drawScene(ctx) {
      ctx.save();
      if (hitShake > 0.2) {
        ctx.translate((Math.random() - 0.5) * hitShake, (Math.random() - 0.5) * hitShake);
      }

      ctx.fillStyle = '#F3F0E6';
      ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

      // Halftone grid
      ctx.fillStyle = 'rgba(20, 21, 23, 0.07)';
      var gridOff = -(camX * 0.4) % 28;
      for (var gx = gridOff; gx < SCREEN_W; gx += 28) {
        for (var gy = 28; gy < GROUND_Y; gy += 28) {
          ctx.fillRect(gx, gy, 2, 2);
        }
      }

      // Parallax background Sydney Harbour Arch
      ctx.beginPath();
      ctx.arc(-(camX * 0.25) + 460, GROUND_Y, 130, Math.PI, 0);
      ctx.lineWidth = 10;
      ctx.strokeStyle = 'rgba(20, 21, 23, 0.07)';
      ctx.stroke();

      ctx.save();
      ctx.translate(-camX, 0);

      // Ground
      ctx.fillStyle = '#141517';
      ctx.fillRect(0, GROUND_Y, WORLD_W, SCREEN_H - GROUND_Y);

      ctx.fillStyle = '#44403C';
      ctx.font = 'bold 13px monospace';
      for (var mx = 100; mx < WORLD_W; mx += 220) {
        ctx.fillRect(mx, GROUND_Y, 2, 10);
        ctx.fillText(mx + 'M', mx - 12, GROUND_Y + 26);
      }

      // Zone signs
      ctx.fillStyle = '#78716C';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText('01 / CS · M.IT', 90, 34);
      ctx.fillText('02 / OVERSEAS 0→1', 740, 34);
      ctx.fillText('03 / AI PROCTOR 12S', 1460, 34);
      ctx.fillText('04 / BAD-CASE BOSS', 2270, 34);

      // Platforms
      platforms.forEach(function (pl) {
        ctx.fillStyle = pl.range ? '#0057FF' : '#141517';
        ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
        ctx.fillStyle = '#F3F0E6';
        ctx.fillRect(pl.x + 4, pl.y + 3, pl.w - 8, 3);
      });

      // Springs
      springs.forEach(function (sp) {
        var compress = sp.bounce > 0 ? 5 : 0;
        ctx.fillStyle = '#FF4D00';
        ctx.strokeStyle = '#141517';
        ctx.lineWidth = 2.5;
        ctx.fillRect(sp.x - 16, sp.y - 14 + compress, 32, 14 - compress);
        ctx.strokeRect(sp.x - 16, sp.y - 14 + compress, 32, 14 - compress);
      });

      // Skill Coins
      coins.forEach(function (c) {
        if (c.got) return;
        var bob = Math.sin(frameCount * 0.1 + c.x * 0.05) * 4;
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0057FF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(c.x, c.y + bob, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0057FF';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(c.label, c.x, c.y + bob + 3);
      });

      // Question Blocks
      blocks.forEach(function (b) {
        var by = b.y - Math.sin((b.bump / 10) * Math.PI) * 14;
        ctx.fillStyle = b.hit ? '#D6D2C7' : '#FF4D00';
        ctx.strokeStyle = '#141517';
        ctx.lineWidth = 3;
        ctx.fillRect(b.x, by, b.w, b.h);
        ctx.strokeRect(b.x, by, b.w, b.h);
        ctx.fillStyle = b.hit ? '#141517' : '#FFFFFF';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.hit ? b.label : '?', b.x + b.w / 2, by + 25);
      });

      // Sydney Blueprint Key & Conveyor
      if (!sydneyState.hasBlueprint) {
        var kBob = Math.sin(frameCount * 0.12) * 5;
        ctx.fillStyle = '#FF4D00';
        ctx.strokeStyle = '#141517';
        ctx.lineWidth = 2.5;
        ctx.fillRect(sydneyState.blueprintX - 18, sydneyState.blueprintY + kBob - 14, 36, 28);
        ctx.strokeRect(sydneyState.blueprintX - 18, sydneyState.blueprintY + kBob - 14, 36, 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('KEY', sydneyState.blueprintX, sydneyState.blueprintY + kBob + 4);
      }

      var fx = sydneyState.leverX;
      ctx.fillStyle = '#E1DDD3';
      ctx.strokeStyle = '#141517';
      ctx.lineWidth = 3;
      ctx.fillRect(fx - 120, GROUND_Y - 34, 260, 34);
      ctx.strokeRect(fx - 120, GROUND_Y - 34, 260, 34);
      for (var rx = fx - 108 + sydneyState.beltOffset; rx < fx + 130; rx += 24) {
        ctx.fillStyle = sydneyState.upgraded ? '#0057FF' : '#78716C';
        ctx.beginPath();
        ctx.arc(rx, GROUND_Y - 17, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      sydneyState.crates.forEach(function (c) {
        var cx = fx - 110 + c.offset;
        ctx.fillStyle = sydneyState.upgraded ? '#0057FF' : '#FF4D00';
        ctx.fillRect(cx, GROUND_Y - 64, 44, 28);
        ctx.strokeRect(cx, GROUND_Y - 64, 44, 28);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(c.label, cx + 22, GROUND_Y - 46);
      });
      ctx.fillStyle = sydneyState.upgraded ? '#0057FF' : '#FF4D00';
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        sydneyState.upgraded ? '咨询+40% · 查单-70%' : sydneyState.hasBlueprint ? '[ACT] 启动0-1升级' : '需要上方KEY',
        fx + 10,
        GROUND_Y - 82
      );

      // Patrolling Enemies
      enemies.forEach(function (en) {
        if (!en.alive) return;
        ctx.fillStyle = '#141517';
        ctx.fillRect(en.x - 18, en.y - 26, 36, 26);
        ctx.fillStyle = '#FF4D00';
        ctx.fillRect(en.x - 10, en.y - 20, 6, 6);
        ctx.fillRect(en.x + 4, en.y - 20, 6, 6);
        ctx.fillStyle = '#141517';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(en.label, en.x, en.y - 32);
      });

      // Stage 3: Proctor Arena
      var px = proctorGame.x;
      ctx.strokeStyle = proctorGame.fever ? '#0057FF' : proctorGame.active ? '#FF4D00' : '#141517';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px - 180, 48, 360, GROUND_Y - 54);
      if (proctorGame.active) {
        var scanY = 58 + ((frameCount * 5) % (GROUND_Y - 80));
        ctx.strokeStyle = proctorGame.fever ? 'rgba(0,87,255,0.4)' : 'rgba(255,77,0,0.4)';
        ctx.beginPath();
        ctx.moveTo(px - 178, scanY);
        ctx.lineTo(px + 178, scanY);
        ctx.stroke();

        ctx.fillStyle = proctorGame.fever ? '#0057FF' : '#FF4D00';
        ctx.font = 'bold 15px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          (proctorGame.fever ? 'FEVER ' : 'RADAR ') + proctorGame.timeLeft + 'S · HIT ' + proctorGame.hits,
          px,
          38
        );

        proctorGame.drops.forEach(function (d) {
          ctx.fillStyle = d.cheat ? '#FF4D00' : d.power ? '#0057FF' : '#57534E';
          ctx.fillRect(d.x - 42, d.y - 14, 84, 28);
          ctx.strokeStyle = '#141517';
          ctx.lineWidth = 2;
          ctx.strokeRect(d.x - 42, d.y - 14, 84, 28);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(d.label, d.x, d.y + 4);
        });
      } else {
        ctx.fillStyle = '#141517';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(proctorGame.done ? '16所高校护航 · 急修-40%' : '[ACT] 12s 监考拦截战', px, 150);
      }

      if (proctorGame.beamTimer > 0) {
        ctx.strokeStyle = proctorGame.fever ? '#0057FF' : '#FF4D00';
        ctx.lineWidth = proctorGame.fever ? 8 : 4;
        ctx.beginPath();
        ctx.moveTo(proctorGame.beamX, player.y - 44);
        ctx.lineTo(proctorGame.beamX, 48);
        ctx.stroke();
      }

      // Stage 4: Boss Fight
      if (!boss.defeated) {
        var bossBob = Math.sin(frameCount * 0.08) * 6;
        ctx.fillStyle = boss.hurtFlash > 0 ? '#FF4D00' : '#141517';
        ctx.fillRect(boss.x - 44, boss.y - 26 + bossBob, 88, 52);
        ctx.fillStyle = '#F3F0E6';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ACC ' + boss.accSteps[3 - boss.hp], boss.x, boss.y + 4 + bossBob);

        // HP pips
        for (var h = 0; h < boss.maxHp; h++) {
          ctx.fillStyle = h < boss.hp ? '#FF4D00' : '#57534E';
          ctx.fillRect(boss.x - 36 + h * 26, boss.y - 42 + bossBob, 20, 6);
        }

        // Prompt Nodes on platforms
        boss.nodes.forEach(function (nd) {
          if (!nd.active) return;
          ctx.fillStyle = '#0057FF';
          ctx.strokeStyle = '#141517';
          ctx.lineWidth = 2.5;
          ctx.fillRect(nd.x - 44, nd.y - 16, 88, 30);
          ctx.strokeRect(nd.x - 44, nd.y - 16, 88, 30);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('[ACT]' + nd.label, nd.x, nd.y + 3);
        });

        // Boss ground waves
        boss.waves.forEach(function (wv) {
          ctx.fillStyle = '#FF4D00';
          ctx.fillRect(wv.x - 24, wv.y - 12, 48, 24);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(wv.label, wv.x, wv.y + 3);
        });

        if (boss.laserBeam) {
          ctx.strokeStyle = '#0057FF';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(boss.laserBeam.x1, boss.laserBeam.y1);
          ctx.lineTo(boss.laserBeam.x2, boss.laserBeam.y2);
          ctx.stroke();
        }
      } else {
        var prog = boss.graphProgress;
        var gNodes = [
          { dx: -115, dy: -20, label: '学情+15% (200+校)' },
          { dx: 0, dy: -72, label: '40周交付 257/288' },
          { dx: 115, dy: -20, label: '视频→图谱→出题' }
        ];
        gNodes.forEach(function (gn) {
          var nx = boss.x + gn.dx * prog;
          var ny = boss.y + 60 + gn.dy * prog;
          ctx.strokeStyle = '#0057FF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(boss.x, boss.y + 60);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          if (prog > 0.6) {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141517';
            ctx.lineWidth = 2;
            ctx.fillRect(nx - 68, ny - 15, 136, 28);
            ctx.strokeRect(nx - 68, ny - 15, 136, 28);
            ctx.fillStyle = '#141517';
            ctx.font = 'bold 11px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(gn.label, nx, ny + 4);
          }
        });
      }

      // Player Afterimages
      player.afterimages.forEach(function (af) {
        ctx.save();
        ctx.globalAlpha = af.life / 22;
        ctx.fillStyle = '#0057FF';
        ctx.fillRect(af.x - 11, af.y - 46, 22, 42);
        ctx.restore();
      });

      // Protagonist Sprite (blink when invulnerable)
      if (player.invuln === 0 || Math.floor(player.invuln / 4) % 2 === 0) {
        drawPlayer(ctx, player.x, player.y);
      }

      // Particles & Popups
      particles.forEach(function (pt) {
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
      });
      popups.forEach(function (pu) {
        ctx.fillStyle = pu.color;
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pu.text, pu.x, pu.y);
      });

      ctx.restore();
      ctx.restore();
    }

    function drawPlayer(ctx, x, y) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(20, 21, 23, 0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.scale(player.facing * (2 - player.squash), player.squash);
      var legSwing = player.onGround ? Math.sin(player.walkPhase) * 7 : 5;
      ctx.strokeStyle = '#141517';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, -18);
      ctx.lineTo(-5 - legSwing, -2);
      ctx.moveTo(5, -18);
      ctx.lineTo(5 + legSwing, -2);
      ctx.stroke();
      ctx.fillStyle = '#141517';
      ctx.fillRect(-12, -40, 24, 24);
      ctx.fillStyle = '#FF4D00';
      ctx.fillRect(-14, -40, 26, 6);
      ctx.fillRect(-20 - Math.abs(legSwing) * 0.4, -38, 8, 5);
      ctx.fillStyle = '#F3F0E6';
      ctx.strokeStyle = '#141517';
      ctx.lineWidth = 3;
      ctx.fillRect(-11, -60, 22, 20);
      ctx.strokeRect(-11, -60, 22, 20);
      ctx.fillStyle = '#0057FF';
      ctx.fillRect(2, -53, 8, 5);
      ctx.restore();
    }

    container.innerHTML =
      '<div class="edition-handheld">' +
      '  <div class="hh-console">' +
      '    <div class="hh-top-bar">' +
      '      <div class="hh-brand"><span class="hh-led"></span><span>ARCADE // PM-01</span></div>' +
      '      <div class="hh-top-tools">' +
      '        <button type="button" class="hh-mini-switch active" id="hh-sfx-btn">SFX ON</button>' +
      '        <span class="hh-mini-switch" id="hh-score-val">PTS 0000 · 0/4</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="hh-bezel">' +
      '      <div class="hh-canvas-wrap">' +
      '        <canvas class="hh-canvas" id="hh-canvas" width="720" height="440"></canvas>' +
      '      </div>' +
      '      <div class="hh-screen-meta"><span>DOUBLE JUMP + DASH</span><span>TAP SCREEN OR KEYS</span></div>' +
      '    </div>' +
      '    <div class="hh-ticker">' +
      '      <span id="hh-ticker-text">' + W.escapeHtml(tickerMsg) + '</span>' +
      '      <span class="hh-ticker-badge">2D</span>' +
      '    </div>' +
      '    <div class="hh-warp-row">' +
      '      <button type="button" class="hh-warp-btn active" data-zone="0">01 学院</button>' +
      '      <button type="button" class="hh-warp-btn" data-zone="1">02 0→1</button>' +
      '      <button type="button" class="hh-warp-btn" data-zone="2">03 监考</button>' +
      '      <button type="button" class="hh-warp-btn" data-zone="3">04 BOSS</button>' +
      '    </div>' +
      '    <div class="hh-deck">' +
      '      <div class="hh-dpad">' +
      '        <button type="button" class="hh-key-btn" id="hh-left" aria-label="向左">◀</button>' +
      '        <button type="button" class="hh-key-btn" id="hh-right" aria-label="向右">▶</button>' +
      '      </div>' +
      '      <div class="hh-action-pad">' +
      '        <button type="button" class="hh-round-btn hh-btn-jump" id="hh-jump"><span>JUMP</span><span class="hh-btn-sub">二段跳</span></button>' +
      '        <button type="button" class="hh-round-btn hh-btn-act" id="hh-act"><span>ACT</span><span class="hh-btn-sub">冲刺/互动</span></button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="hh-bottom-strip">' +
      '      <div class="hh-grille"><span></span><span></span><span></span><span></span><span></span><span></span></div>' +
      '      <button type="button" class="hh-spec-btn" id="hh-spec-btn">SPEC / 联系方式</button>' +
      '    </div>' +
      '  </div>' +
      '  <div id="hh-spec-slot"></div>' +
      '</div>';

    var canvas = container.querySelector('#hh-canvas');
    var ctx = canvas.getContext('2d');

    function loop() {
      if (!canvas.isConnected) return;
      updatePhysics();
      drawScene(ctx);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    canvas.addEventListener('pointerdown', function (e) {
      var rect = canvas.getBoundingClientRect();
      var cx = ((e.clientX - rect.left) / rect.width) * SCREEN_W + camX;
      var cy = ((e.clientY - rect.top) / rect.height) * SCREEN_H;

      if (proctorGame.active) {
        for (var i = proctorGame.drops.length - 1; i >= 0; i--) {
          var d = proctorGame.drops[i];
          if (Math.abs(cx - d.x) < 56 && Math.abs(cy - d.y) < 36) {
            if (d.cheat) {
              proctorGame.hits += 1;
              if (proctorGame.hits >= 4) proctorGame.fever = true;
              hitShake = 5;
              addBurst(d.x, d.y, '#FF4D00', 12);
              addScore(45, d.x, d.y - 16, null, '#FF4D00');
              playTone(880, 0.09, 'square');
            } else if (d.power) {
              proctorGame.fever = true;
              addBurst(d.x, d.y, '#0057FF', 14);
              addScore(60, d.x, d.y - 16, 'FEVER 宽激光!', '#0057FF');
              playTone(980, 0.14, 'triangle');
            } else {
              combo = 0;
              score = Math.max(0, score - 20);
              addPopup(d.x, d.y - 16, '误杀白名单 -20', '#141517');
              playTone(170, 0.15, 'sawtooth');
              syncBadges();
            }
            proctorGame.drops.splice(i, 1);
            return;
          }
        }
      }
      fireAction();
    });

    function bindHoldButton(btn, keyName) {
      function down(e) {
        e.preventDefault();
        keys[keyName] = true;
        btn.classList.add('pressed');
      }
      function up() {
        keys[keyName] = false;
        btn.classList.remove('pressed');
      }
      btn.addEventListener('pointerdown', down);
      btn.addEventListener('pointerup', up);
      btn.addEventListener('pointerleave', up);
      btn.addEventListener('pointercancel', up);
    }

    bindHoldButton(container.querySelector('#hh-left'), 'left');
    bindHoldButton(container.querySelector('#hh-right'), 'right');

    container.querySelector('#hh-jump').addEventListener('pointerdown', function (e) {
      e.preventDefault();
      jump();
    });
    container.querySelector('#hh-act').addEventListener('pointerdown', function (e) {
      e.preventDefault();
      fireAction();
    });

    container.querySelectorAll('.hh-warp-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        btn.blur();
        warpToZone(Number(btn.getAttribute('data-zone')));
      });
    });

    container.querySelector('#hh-sfx-btn').addEventListener('click', function (e) {
      e.currentTarget.blur();
      sfxOn = !sfxOn;
      e.currentTarget.classList.toggle('active', sfxOn);
      e.currentTarget.textContent = sfxOn ? 'SFX ON' : 'SFX OFF';
      if (sfxOn) playTone(520, 0.08, 'triangle');
    });

    container.querySelector('#hh-spec-btn').addEventListener('click', function () {
      specOpen = !specOpen;
      var slot = container.querySelector('#hh-spec-slot');
      if (!specOpen) {
        slot.innerHTML = '';
        return;
      }
      slot.innerHTML =
        '<div class="hh-spec-drawer">' +
        '  <div class="hh-spec-row"><span>ROLE</span><strong>AI 产品经理 · 互动档案</strong></div>' +
        '  <div class="hh-spec-row"><span>EDUCATION</span><span>CS 硕士 Top 10% / 本科 Top 5%</span></div>' +
        '  <div class="hh-spec-row"><span>AI EDU</span><span>40周 257/288 · 200+ 院校 · +15%</span></div>' +
        '  <div class="hh-spec-row"><span>OVERSEAS 0→1</span><span>咨询 +40% · 4h→即时 · 查单 -70%</span></div>' +
        '  <div id="hh-contact-slot" style="margin-top:10px"></div>' +
        '</div>';
      W.mountContactBar(slot.querySelector('#hh-contact-slot'), 'hardware');
    });

    function onKeyDown(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        jump();
      }
      if (e.key === ' ' || e.key === 'j' || e.key === 'J') {
        var tag = document.activeElement ? document.activeElement.tagName : '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          fireAction();
        }
      }
    }

    function onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return {
      destroy: function () {
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      }
    };
  }

  global.AIPM_EDITION_HANDHELD = { mount: mount };
})(window);
