(function (global) {
  'use strict';

  var RESUME = {
    profile: {
      name: 'AI 产品经理',
      title: 'AI Product Manager · 互动作品集',
      tagline: 'CS 硕士背景 × 0→1 规模化 AI 落地 × 全栈 Vibe Coding 能力',
      summary:
        '计算机科学背景，专注 AI 在真实复杂业务场景中的产品化落地。主导 AI 学情分析、AI 监考反作弊、AI 知识图谱与自动出题从 0 到 1 规模化上线；具备全英语跨文化 0-1 数字化交付经验，并能用 Cursor / React / Python 快速验证原型。'
    },

    heroStats: [
      { value: 200, suffix: '+', label: 'AI 学情落地院校', sub: '单校部署成本 -60%' },
      { value: 257, suffix: '项', label: '40周累计交付需求', sub: '完成率 89.5% · 周均 7.2 项' },
      { value: 15, prefix: '+', suffix: '%', label: 'AI 识别准确率提升', sub: '3 轮 Prompt 边界迭代' },
      { value: 40, suffix: '%', label: '线上咨询量增长', sub: '响应 4h → 即时自动回复' }
    ],

    education: [
      {
        school: '海外高校 · 计算机科学与技术',
        degree: '硕士',
        period: '两年制全英文授课',
        rank: 'Top 10%',
        courses: ['项目管理', '机器学习', '人机交互', '自然语言处理', '数据分析', '云计算 (AWS)']
      },
      {
        school: '国内财经类高校 · 计算机科学与技术',
        degree: '金融信息技术方向 · 本科',
        period: '四年制',
        rank: 'Top 5%',
        courses: ['C++ / C# / Java / Python', '数据库', '金融学', '经济学', 'ERP 沙盘模拟']
      }
    ],

    experiences: [
      {
        id: 'ai-edu',
        company: 'AI 教育科技企业',
        location: '核心 AI 产研线',
        role: '产品经理（AI 方向）',
        period: '全周期产品化落地',
        overview:
          '负责智能课堂（AI 学情分析 / 知识图谱 / 大数据屏）及考试系统（AI 线上监考 / AI 出题）核心 AI 模块。40 周管理 288 项需求，交付 257 项（完成率 89.5%，周均交付 7.2 项），支撑多所院校验收与招标节点。',
        projects: [
          {
            id: 'proj-analytics',
            name: '项目一：AI 学情分析 & 大数据可视化',
            product: '智能课堂',
            period: '核心模块',
            pain: '访谈 10+ 院校教务老师，发现传统数据仅停留在签到层面，无法反映真实课堂状态。',
            action:
              '设计“视频分析 → 播放器 → 后台统计”三层数据闭环与多维学情指标（到课率/前排率/抬头率/行为识别）；主导 Prompt 工程设计，明确输入输出结构与侧脸/遮挡/弱光异常边界规则，推动算法完成 3 轮迭代。',
            metrics: ['落地 200+ 院校', '识别准确率 +15%', '单校部署成本 -60%', '预警由事后变实时'],
            labType: 'prompt-boundary'
          },
          {
            id: 'proj-proctor',
            name: '项目二：AI 线上监考防作弊系统',
            product: '考试系统',
            period: '风控模块',
            pain: '复盘 16 所院校考试季，发现悬浮窗遮挡、AI 工具调用、iOS 快捷指令截图三类新型作弊，传统截屏检测失效。',
            action:
              '协同技术确定“屏幕录制 + 抽帧分析”路线；设计 iOS/Android 多端配置体系与阈值触发规则（悬浮窗/AI 调用/灵动岛截图），统筹客户端、后端、算法三端联调并平衡隐私合规边界。',
            metrics: ['护航 16 所院校考试季', '紧急 Bug 响应 -40%', '配置能力抽象复用'],
            labType: 'anti-cheat'
          },
          {
            id: 'proj-graph',
            name: '项目三：AI 生成知识图谱 & 自动出题',
            product: '智能课堂 & 知识图谱',
            period: 'AI 工具链',
            pain: '教师手动构建课程图谱平均耗时 4-6 小时，且知识点覆盖率难以保证。',
            action:
              '打造“视频 → 图谱 → 题目”一体化方案：设计视频/文档双模态提取 Prompt（章节级/概念级粒度、关联权重、树状结构），开放教师自定义提示词二次生成并一键并入图谱，同步输出分级试题。',
            metrics: ['替代 4-6 小时手工建图', '支持自定义 Prompt 粒度', '视频→图谱→题目闭环'],
            labType: 'knowledge-graph'
          }
        ]
      },
      {
        id: 'overseas-b2b',
        company: '海外传统制造企业（全英文团队）',
        location: '0→1 数字化升级',
        role: '产品经理',
        period: '独立主导落地',
        overview:
          '全英文团队独立主导传统制造企业 0→1 数字化升级，规划并落地“前端展示与咨询平台 + 后台案例库与订单进度系统”，建立标准化标签体系并打通前后台实时数据同步。',
        projects: [
          {
            id: 'proj-web',
            name: '项目一：前端案例展示与线上咨询平台',
            product: '官网 & 自动咨询系统',
            period: '前台系统',
            pain: '无官网，咨询依赖电话邮件平均等待 4 小时，客户无法查看过往作品导致转化低。',
            action:
              '从后台动态读取案例轮播，支持结构类型/材质/风格多维筛选；集成线上咨询表单，提交即自动发送确认邮件并同步通知销售团队。',
            metrics: ['线上咨询量 +40%', '响应 4 小时 → 即时回复', '销售每周省 5 小时'],
            labType: 'overseas-roi'
          },
          {
            id: 'proj-admin',
            name: '项目二：后台案例库与订单进度管理系统',
            product: '多角色内部管理后台',
            period: '后台系统',
            pain: '案例散落员工手机与纸质夹中，订单进度靠人工反复沟通易延误。',
            action:
              '设计批量导入与分类检索体系；构建 5 节点订单状态流（待处理→设计中→生产中→安装中→已完成）；实现前后台实时同步与业务数据看板。',
            metrics: ['案例查找效率 +60%', '订单查询时间 -70%', '前后台实时联动'],
            labType: 'overseas-roi'
          }
        ]
      }
    ],

    skills: [
      { category: 'AI & Vibe Coding', items: ['ChatGPT', 'Cursor', 'Deepseek', 'Prompt 工程', 'AI Workflow'] },
      { category: '原型 & 数据洞察', items: ['Figma', 'Axure', 'Canva', 'Tableau', 'Power BI'] },
      { category: '工程 & 全栈底座', items: ['React', 'Next.js', 'Python', 'Java / C++', 'SQL Server / MongoDB / Oracle', 'AWS / GCP'] },
      { category: '协同 & 国际视野', items: ['Jira', 'Slack', '飞书项目', '雅思 6.5 (流畅英文工作)'] }
    ],

    awards: [
      '优秀毕业生 · 本科 Top 5% / 硕士 Top 10%',
      'HCIA 云计算认证 · 雅思 6.5 分 / CET-6',
      '国际大学生创业大赛三等奖 · 全国财经类双创优胜奖',
      '省市级创新创业大赛银奖 / 铜奖'
    ],

    labs: {
      promptBoundary: {
        scenarios: [
          {
            id: 'side-face',
            label: '大角度侧脸',
            desc: '学生低头记笔记或与邻座讨论，人脸关键点部分缺失',
            beforeAcc: '68.4%',
            afterAcc: '86.2%',
            beforeIssue: '直接判为“离座/未到课”，引发院校教师误报投诉。',
            promptRule: '定义姿态容错边界：连续 ≥ 5 帧侧脸角度 < 55° 且躯干仍在座位区域时，降级标定为“疑似笔记/低头”，不触发离座告警。'
          },
          {
            id: 'occlusion',
            label: '前排遮挡',
            desc: '后排学生被前排同学或水杯/电脑屏幕遮挡肩部以上',
            beforeAcc: '64.0%',
            afterAcc: '81.5%',
            beforeIssue: '单帧丢目标导致抬头率波动剧烈，课程报告曲线失真。',
            promptRule: '引入时序平滑约束：结合前后 10s 播放器锚点轨迹与半身轮廓特征进行状态保持，设定 3s 遮挡缓冲窗口。'
          },
          {
            id: 'low-light',
            label: '投影暗光',
            desc: '阶梯教室拉窗帘播 PPT，画面整体照度偏低且局部反光',
            beforeAcc: '71.2%',
            afterAcc: '87.9%',
            beforeIssue: '行为识别置信度骤降，产生大量无效异常日志冲击运维。',
            promptRule: '新增暗光置信度分级协议：亮度均值低于阈值时自动切换红外/轮廓优先 Prompt 分支，仅上报高置信异常事件，降噪 60%+。'
          }
        ]
      },

      knowledgeGraph: {
        granularities: [
          {
            id: 'chapter',
            label: '章节宏观粒度',
            promptSnippet: '提取视频课程一级章节框架，输出核心模块与前置依赖权重，过滤细节定义。',
            nodes: [
              { title: '1. 课堂行为感知', weight: '核心 0.92', children: ['姿态估计链路', '三层数据闭环'] },
              { title: '2. Prompt 边界工程', weight: '高优 0.88', children: ['异常规则定义', 'JSON Schema 约束'] },
              { title: '3. 大数据屏标准化', weight: '复用 0.84', children: ['单校一键部署', '实时预警阈值'] }
            ],
            quiz: {
              question: '【章节级自动出题】在智能课堂 AI 学情方案中，如何实现单校部署成本降低 60%？',
              options: [
                'A. 取消后台统计模块，只保留前端播放器',
                'B. 将 AI 大数据屏抽象为标准化方案，实现一键配置复用',
                'C. 全部改回人工签到表'
              ],
              answerIndex: 1,
              explain: '正确！通过视频分析→播放器→后台统计三层闭环与标准化大数据屏方案，支撑 200+ 院校快速复制落地。'
            }
          },
          {
            id: 'concept',
            label: '概念细颗粒度',
            promptSnippet: '下钻至具体技术概念与风控指标，关联跨模块知识点并生成应用层变式考题。',
            nodes: [
              { title: '屏幕录制+抽帧', weight: '关键 0.95', children: ['绕过传统截屏限制', '捕获悬浮窗内容'] },
              { title: '三端风控联调', weight: '高频 0.90', children: ['iOS 灵动岛识别', '隐私合规脱敏边界'] },
              { title: '双模态知识抽取', weight: '创新 0.89', children: ['视频字幕对齐', '自定义 Prompt 重组'] }
            ],
            quiz: {
              question: '【概念级自动出题】面对考生使用“悬浮窗遮挡”与“iOS 快捷指令截图”作弊，产品技术路线应如何切入？',
              options: [
                'A. 继续高频调用传统单帧手机截屏',
                'B. 直接在考试期间后台读取考生所有相册原图',
                'C. 采用屏幕录制 + 抽帧分析，并设置脱敏阈值兼顾隐私合规'
              ],
              answerIndex: 2,
              explain: '精准命中！传统截屏看不到悬浮窗内容，采用录屏抽帧并严格限定触发规则与合规边界，护航 16 所院校考试季。'
            }
          }
        ]
      },

      antiCheatSignals: [
        { id: 'float', type: 'cheat', label: '悬浮窗遮挡层', tag: '高危作弊', detail: '检测到 18% 屏幕区域被透明浮窗覆盖（传统截屏盲区）' },
        { id: 'ai-call', type: 'cheat', label: '外部 AI 工具调用', tag: '高危作弊', detail: '抽帧捕获切屏唤起悬浮问答助手并输入题干关键字' },
        { id: 'island', type: 'cheat', label: 'iOS 快捷指令截图', tag: '高危作弊', detail: '触发灵动岛异常状态与快捷指令自动化连拍流' },
        { id: 'normal-calc', type: 'safe', label: '系统白名单计算器', tag: '正常允许', detail: '考场配置允许的内置辅助工具，切勿误杀！' },
        { id: 'normal-scroll', type: 'safe', label: '试卷翻页滚动', tag: '正常操作', detail: '常规答题交互行为，保持隐私与体验零打扰' }
      ]
    }
  };

  global.AIPM_RESUME = RESUME;
})(window);
