# MaxNow 上下文总览

## 李俊芭蕾签到与下课（2027-01-01）

闻道在上课期间就可能把课程从活动预约移到出勤记录。前端用 balletAttendancePhase 判断已签到、上课中、已结束和已上完。课卡在起止时间本地重绘，不发起额外同步。训练记录、成长和总览统一按 getBalletCompletedTrainingRecords 的截止时间统计，源汇总提前包含签到时按已完成明细重算。课表匹配还要核对教室，避免把同时段另一节课标为本人出勤。

## 舞蹈消费统计（2026-12-29）

总览按分计价，单课定价和净节省规则见 SPEC.md。danceExpenses 将两家已上课程与李俊 transferredRecords 合并，仅用于消费统计。未确认出勤的预约不能推断为转出或全额损失。danceWeeklyMetric 另计待上和候补，schoolWeekAvailable 核对校宝整周覆盖。怡睿韵通过 schoolLessonCredits 统一课表与消费估算，优先读取 consumed，待上按时长、教室编号与报名人数估算，不用容量判断楼层。李俊按 recordOrigin、首节体验时间和 specialAnnualCard 计价，不从课卡余额推断。累计费用和曲线共用同一组记录，不影响训练统计和预约。见[舞蹈消费验收记录](qa-concerns.md#舞蹈消费统计)。

## 怡睿韵连堂课与扣课（2026-12-26）

校宝上课记录最初只带课时包名。同步时用详情链接的 dateTime 校验本地日期与开课分钟，在同档案、同日、同老师的个人排课中双向唯一匹配。原始参数只在内存处理。午夜占位只允许整组一对一时回退，冲突不按扣课量或列表顺序推断。历史缓存也核对开课时间。schoolAttendance 继续只统计明确出勤，当天必须已结束。「体验课」和软开基本功按普通软开分类。训练记录的名称分组与扣课明细复用 danceCourseTitle 展示当节教学内容。缺失时保留原名，不跨日期补动作。90 分钟课程以 2 课时为基数按人数估算，实扣以校宝为准，统计按实际分钟。

## 舞蹈面板共用组件（2026-12-27）

总览和机构课卡共用 createBalletTimetableCourse。danceRows 在合并怡睿韵个人与场馆课程时统一按原课名计算课型。怡睿韵色表只作用于带对应 data-school 的课卡和筛选按钮，以免覆盖总览中李俊芭蕾的级别色。总览单独处理紧凑排版和撞课描边。

两家训练记录共用 renderTrainingPanel，周期与三列排序按机构分开。怡睿韵用 schoolAttendance 聚合，按课名替代级别，扣课明细保留未确认行。总览复用 renderBalletPlanWeekTimeline，按机构分列，机构个人周安排仍按教室分列。总览的两种模式均在紧凑卡底部显示已约人数与总名额。李俊通过唯一场馆课程匹配，怡睿韵的已上课记录从同一节个人排课补充人数，数据缺失时不展示。怡睿韵本次约课对应最近一次单目标检查，规则和检查详情从「约 · 规则」按钮展开。改动仅涉及展示。

## 怡睿韵每周预约（2026-12-31）

周三仅匹配 19:10–20:10 佳佳老师在教室1的软开课7，无余位或缺课时跳过。2027 年 1 月 6 日已约的软开课5保留，首次按新规则预约 1 月 13 日的课。切换后 rules 展示新目标，last 保留上一次实际执行的课程。

scripts/book_yiruiyun.py 独立于原有校宝只读入口，固定三节按星期和整节身份匹配，使用独立系统账号和私有防重复提交记录。服务部署、停用与两次定点观察见 SERVER_RUNBOOK.md。仪表盘从受保护的运行时链接 yiruiyun-booking.json 获取助手结果。查看个人排课仍以 yiruiyun.json 为准。12 月 26 日实测，1 月 2 日 14:00 的课在 13:59:57 至 14:00:03 之间出现，20:59 与 21:01 两次课表均为相同的 11 节。按 Owner 要求，只在提前 7 天的开课时刻尝试预约，周三 19:10、周六 12:00、周日 12:30。预约定时器与脚本同步取消晚间补查，历史观察数据保留。

## 舞蹈总览（2026-12-25）

怡睿韵在同一隔离进程内先发布课表和人数，通知 systemd 就绪后代理即返回成功。校宝业务查询按日期分批并发，最多三路，复用本次 HTTPS 连接。后台先更新课时包和出勤，accountStatus 与 accountAsOf 分别表示状态和最后成功时间，失败保留同一登录代次的旧数据。超过七天的确认出勤只在日期、课时包名称、老师和扣课时数唯一匹配且核对未满一天时复用。排课与学员编号仍只在内存中使用。见[课表优先刷新验收记录](qa-concerns.md#怡睿韵课表优先刷新)。

场馆教学内容和难度按日期、时间、教室、课程和老师唯一匹配，按每节的 lessonCheckedAt 独立缓存一小时。旧 topicCheckedAt 只能沿用标题，仍在可约列表的场次重新核对难度。后台补齐后移除 topicsPending，不修改 dataAsOf 或 timetableAsOf。页面只对同一次刷新重绘课表。见[异步更新验收记录](qa-concerns.md#怡睿韵后台更新教学内容)和 SERVER_RUNBOOK.md。

怡睿韵按需同步在场馆列表去重前，用校宝排课编号把报名人数和名额补入个人排课。列表缺少人数时读取同一排课的详情并校验，编号只在内存中匹配。人数沿用场馆列表的五分钟缓存，个人安排有变动时重新读取。见[已排课人数验收记录](qa-concerns.md#怡睿韵已排课人数)。

怡睿韵楼上是教室2，楼下是教室1。按校宝的教室编号分列，不按人数推断楼层。

校宝按需同步用 lesson_fields 从个人排课的 classTheme 和场馆单节详情的 theme 分别提取可选 lessonTopic 和 difficultyStars。课表使用 danceCourseTitle 拼接标题，createBalletTimetableCourse 单独绘制难度星。教学内容和星数不写进 courseName，也不按图片或班名推断。见[课表验收记录](qa-concerns.md#怡睿韵课表教学内容)。

校宝业务刷新用 `previous_slots` 区分场馆余位短缓存和历史排课。同一登录代次内，`retain_started_slots` 从上次成功快照的 `timetable` 保留本周已开始的场馆课。新场馆数据和个人排课优先，不回填 `schedule` 或 `records`。页面按北京时间切换上课中和已结束，沿用李俊的 `past` 样式。没有历史快照的课程无法回补。

校宝常驻观察、登录版本监听与每分钟本地状态发布已开机启用。首轮交接保留原 37 次成功记录，不重置一小时间隔。业务单元独立处理明确的认证阻断和场馆课表 5 分钟短缓存。云服务卡的课程状态只表示最近一次任务结果，与小时观察分别读取。两家机构共用训练概览、成长和成就组件。训练概览和李俊的全部训练记录共用 `trainingAveragesAt`，分别按各机构的首课日和最新成功同步日计算自然周、自然月均值。两家的统计、记录、激活状态与自动化规则分别维护。校宝没有接入写操作。

页面复用 `ballet` 路由，兼容 `#dance`。每次进入重置为总览和本周个人安排，切换机构只改变当前页面视图。闻道原功能在李俊芭蕾，仅总览使用 #dance-mode 切换课表范围。怡睿韵下方固定展示完整场馆课表，与李俊共用 renderStudioTimetable。两家的教室映射、状态判定、老师高亮独立。怡睿韵在课程卡位置展示「课程与课时」，两家共享单卡切换组件，各自保存选择。独立的个人周安排复用 renderBalletPlanWeekTimeline，仅展示校宝个人排课与确认出勤。下方场馆课表独立切周，按课名匹配 SCHOOL_COURSE_TYPES，课型和老师筛选均不改变个人周安排。总览按两家确认出勤统计，校宝仅上课详情为“上课”时才计入，匹配不到唯一时间的记录不推算时长。两源按各自的时间与状态展示。

`scripts/probe_schoolpal_session.py` 分三种进程运行。小时检查只查身份及固定课表，已取消附带的六小时读取。`--serve-refresh` 复用只读刷新服务代码，使用专属账号、端口与固定单元。`--refresh-courses` 独立读取并发布课程数据。生产 `dash/data/yiruiyun.json` 为受保护的运行时链接，禁止提交。首次进入舞蹈和刷新总览触发两家，机构内只刷新该机构。额外业务访问影响连续闲置观察。部署及恢复见 `SERVER_RUNBOOK.md`。

## 云服务监控（2026-12-20）

“校宝 Session 实验”每小时检查一次，不设截止时间，首次失败即停。每分钟发布一次脱敏状态，页面可见时轮询，失败时云服务导航和系统卡给出提示。状态发布只读本地记录，不会恢复或重新启动检查。更换校宝观察服务名称时同步调整 `scripts/sync_cloud_status.py` 的单元名。按 Owner 要求不再采集和展示网卡流量。

## 校宝学员会话独立验证（2026-12-20）

Owner 要求怡睿韵课程同步可在电脑关机、微信退出后由服务器独立运行。已在退出桌面微信、确认相关进程为零后，用该账号已授权的校宝会话在当前 MaxNow 服务器成功读取身份及真实课表。网页的微信环境提示和未登录请求的 405 都不能据此推断已授权 API 无法独立使用。

12 月 20 日按 Owner 要求取消 100 天上限，沿用原加密会话和固定课表日期。累计时长和成功次数包含原 20 分钟阶段及切换时的验证。切换验证后才开始第一个完整的一小时间隔。`scripts/probe_schoolpal_session.py` 只允许身份和课表查询，任何请求或数据校验失败就停止，`Restart=no`。会话加密保存，探针结果不含身份、课程详情或凭证。持续活动记录无法单独证明访问续期，网络故障也不代表登录失效。会话观察记录与舞蹈页课表分开保存。操作和当前单元见 `SERVER_RUNBOOK.md`。

## 闻道会话探针切换（2026-12-03）

新机 `124.156.230.138` 已接管每 20 分钟一次的只读闻道会话检查，旧机的探针与自动交接已暂停。周日自动抢课仍在两台机器排程。详见 `SERVER_RUNBOOK.md`。

## 当前服务器入口（2026-12-17）

Owner 的 Mac 和 Windows 电脑都可通过 `ssh maxnow` 连接 `ubuntu@124.156.230.138`。已核实新机部署目录 `/var/www/maxnow-dashboard`、Nginx、Dash 认证和 OpenClaw Gateway。连接与只读检查见 `SERVER_RUNBOOK.md`。

## 2026-11-22 周一、周二预约取消

11/23–11/24 圈选的三条预约和一条排队均已取消。闻道独立实时复核保留 11/25–11/28 的五条预约和一条排队，MaxNow 芭蕾页于北京时间 14:39:53 同步成功。详见 `SERVER_RUNBOOK.md`。

## 2026-11-15 跳过一轮自动抢课

11 月 15 日自动抢课不运行，11 月 22 日 14:20 起恢复每周自动抢课。临时日期例外落实在 Fast Path timer。详见 `SERVER_RUNBOOK.md`。

## 闻道会话检查自动交接

生产凭据版本更新后由 `maxnow-wenda-session-credential.path` 触发交接。新探针读取生产加密凭据，每 20 分钟只读检查，按代保留日志并由原有发布器生成页面状态。详见 `SERVER_RUNBOOK.md`。

## 2026-11-14 下午恢复闻道会话检查

生产会话于 15:29 更新，实时课表和活动预约通过，15:30 完整同步成功。独立 v8 探针以同一新会话开启新的寿命统计，每 20 分钟访问固定课表。以后更换生产凭据时，若要继续检查，需同时交接独立探针及状态发布来源。详见 `SERVER_RUNBOOK.md`。

## 2026-11-14 闻道同步恢复

生产会话已更新，实时课表和活动预约查询通过，芭蕾页 09:13 同步成功。独立生命周期探针记录的是已经结束的上一代会话。脱敏经过见 `SERVER_RUNBOOK.md`。

## 2026-11-08 周日延迟放课补查

`book_ballet_fast.py` 在 14:20 的四轮扫描全部成功且六天均无课程时，同一任务等到 14:21 再读一轮。补查与首轮共用选课、预检、幂等及串行提交，整次记一次运行，正常结束时用 `timings.lateDiscoveryRetryAt` 标记补查。部署验收用合成课表，不启动真实抢课。

## 2026-11-02 周二预约取消

Owner 截图指定的 11/03 18:45–20:15 王嘉豪小教室 L2 已实时唯一匹配、零 mutation 预检并单次取消。独立完整查询确认仅保留 11/04 20:00–21:30 张瀚泽大教室 L1.5；隔离 full-sync 成功，公开数据时间 2026-11-02 23:13:14，JSON / JS 一致。长期抢课规则不变。

## 2026-11-01 下周预约调整

Owner 后续新截图指定周一软开 / L2、周二软开排队、周三软开四节，均已实时精确匹配、零 mutation 预检并分别单次取消，独立完整查询复核。当前仅保留 11/03 18:45–20:15 王嘉豪小教室 L2、11/04 20:00–21:30 张瀚泽大教室 L1.5，均 booked。隔离 full-sync 成功，公开数据时间 2026-11-01 21:52:33，JSON / JS 一致且 fresh；长期规则不变。

Owner 截图指定的 11/05 周四起四节课（周四 L1.5、周五 L1.5 / 软开课、周六 L1.5 排队）已实时唯一匹配、零 mutation 预检并分别单次取消。独立实时查询确认仅保留 11/02–11/04 的 6 条预约 / 排队；隔离 full-sync 成功，公开数据时间 2026-11-01 20:15:23，JSON / JS 一致且 fresh。本次不改变长期抢课规则。

## 2026-10-27 周三预约取消

Owner 截图指定的 10/28 20:00–21:30 张瀚泽大教室 L1.5 已经实时唯一匹配、零 mutation 预检并单次取消；独立完整预约查询只剩 10/29、10/30 两节 L1.5。隔离只读同步成功，公开数据时间为 2026-10-27 21:50:58；本次只调整该节预约。

## 2026-10-25 单周预约调整

Owner 随后要求周五 10/30 18:45–20:15 申昊清小教室 L1.5 取消后用老卡重约。已单次取消并用 2026-07-26 开卡、2027-02-07 到期的老卡单次重约成功；零激活、不顺延新卡，最终三节均 booked。该次执行只在内存收紧选卡与提交约束，不修改长期规则或持久入口。

Owner 要求 10/26–11/01 仅保留红框内三节 L1.5：周三 20:00 张瀚泽大教室、周四 18:45 张瀚泽小教室、周五 18:45 申昊清小教室。其余 6 个预约和 1 个候补已逐节取消，独立实时查询确认仅剩三节，随后隔离只读同步成功。这是本周一次性调整，不修改 Fast Path 长期选课规则；操作细节见 SERVER_RUNBOOK.md。

## 2026-10-18 取消入口分页修复

取消入口与实时查询共用 fetch_active_booking_index，完整读取活动预约分页，再精确匹配单课及官方取消 contract。WendaCancellationSource 只转发既有固定列表分页 POST；列表异常失败关闭，dry-run 零 mutation、execute 单次取消与未知结果不重试规则保持。


## 豆奶下线（2026-10-11）

豆奶功能已于 2026-10-11 按 Owner 要求下线：不展示、不采集、不保存当前账号、签到或流量数据，删除专用登录凭据和运行文件。旧 #dounai 链接回到首页，浏览器打开新版时清除原豆奶缓存。下方豆奶历史说明仅代表已停用功能，不得据此恢复采集或凭据。

## 芭蕾页面即时刷新（2026-10-11）

历史列表 / 详情与活动预约列表 / 详情在同步开始时重叠读取，课表继续后台读取；所有读取共用最多 3 条 HTTPS 连接。预约使用独立详情缓存，避免并发修改历史缓存；全部成功并校验后才发布。安全日志 bookings_wall 是后台预约耗时，bookings_join 只记录历史完成后的等待，两者不能与其他重叠阶段直接相加；实时读取范围与五分钟课表缓存规则不变。

刷新与数据连接共用 `ballet-connection-status`，移除重复刷新 pill 和通知；`balletRefreshUiState` 在普通数据重绘时保护运行 / 失败状态，成功释放覆盖恢复已同步。接口提供安全的 `finishedAt` 与 `durationSeconds`，不发布 unit、源标识或凭据。计时器必须在成功、失败和 finally 中清理。`build_timetable_snapshot` 周日下午先读下周，已发布时只补今天，未发布时完整回退本周；单次按日期复用已读页面，已发布情形从 14 次降为 8 次。

`ballet_refresh_service.py` 是独立于认证服务的低权限回环 HTTP 入口（8766），nginx 对精确 `/api/ballet/refresh` 使用现有 auth_request。每次打开 MaxNow 后首次进入芭蕾自动 POST；当前页面内存中的 balletAutoRefreshStarted 在调用前置为 true，切页返回或失败不再自动触发，重新加载后重置；手动按钮使用同一路径；GET 轮询任务状态，结束后重读全部芭蕾展示源。单进程锁合并并发，完成后 60 秒复用结果；不会修改旧更新时间或清空最后成功内容。专用用户经精确 polkit 规则只允许 start `maxnow-ballet-full-sync.service`，不读取闻道凭据 / 私有账本，不参与抢课关键路径。

这个文件主要给 Codex / 代理接力使用，用来快速恢复 MaxNow 的项目上下文；Owner 也可以阅读，但它不是汇报文档。

它回答一个问题：MaxNow 的上下文分别放在哪里、谁来维护、什么时候更新。

## 当前目标

- 2026-11-14 普通预约和周日 Fast Path 的共享选卡策略只使用已激活卡。需要激活时由 Owner 手动操作，两条预约入口均拒绝激活相关请求。同步、查询、预约、取消和 Fast Path 底层共用 HTTP 白名单。OpenClaw 实时查询 skill 同步撤销旧激活指引。

- 2026-10-11 课程卡改为状态列表浮层切换；隐藏 select 只作为轮播内部索引映射，用户通过 details / summary 与状态按钮选卡。主卡显示剩余课次和到期日，辅助使用 / 期限进度保留；三状态和空值规则沿用现有 read model，不修改任何课程数据。

- 2026-10-11 修复未激活会员卡导致 `source_changed`：源明确“未激活”且有效期仅为空 `~` 时保留空日期和源剩余课次，公开状态为 `unactivated`，预测字段为空；不得将这类卡推断为使用中或已到期，也不猜测缺失总次数。使用中卡完整性检查继续失败关闭。

MaxNow 要成为一个私人状态工作站，而不是新闻站或通用仪表盘。

它应该帮助 Owner 每天快速看见：

- 我今天处在什么状态。
- 我当前正在推进哪些主线。
- 今天和本周发生了什么重要事情。
- 最近 30 天有哪些持续主线、决定和卡点。
- 下一节芭蕾课是什么、最近实际训练节奏如何。
- OpenClaw、服务器、数据同步和 Token 使用是否正常。
- 有哪些外部 AI / 工具信号值得稍后注意。

## 上下文分层

### 0. 仓库出口

- 2026-10-11 课程卡单面板已在线上文件中生效：标题栏原生下拉选卡，使用 `styles.css?v=283` / `app.js?v=253`；部署记录版本 `1.0.11.52`，运行态芭蕾数据保留。服务器检查与认证边界通过，线上登录后的视觉验收尚未取得；详见 `SERVER_RUNBOOK.md`。

MaxNow 当前使用一个 GitHub 仓库，同时维护两个站点出口：

- `dash/`：`dash.maxnow.cn` 的私人状态工作站，包含页面代码和 `dash/data/*` 运行数据。
- 2026-09-28 加载优化：主脚本从 head defer 下载；当前路由先恢复 last-good 缓存，再并行请求并逐项渲染，JSON 请求 12 秒超时、在途请求去重；缓存保留原时间与错误状态，封面自动预生成移到芭蕾数据加载结束。维护时不要恢复整页等待全部数据的渲染方式。网络延迟仍须单独测量，逻辑测试不能替代线上体感验证。
- 2026-10-06 修复对话式预约源对象缺少活动预约分页转发的方法；普通预约的预检、提交前幂等检查与写后复核现在共用完整分页读取器。当天按 Owner 截图完成三节取消与两节预约，生产面板已只读刷新；后续维护须保留本次修复，不得退回只读首页的预约判断。
- 2026-10-08 三项 Dash UI 调整已合入并部署，版本 `1.0.11.46`：生活和同行记入口暂时下线，芭蕾课程卡类型列表可滚动切换，训练记录同时展示时间和节数并移除历史列表。服务器只更新静态代码，运行态 `ballet.json` / `.js` 保留 22:00 的 49 节数据；本地与服务器主分支对齐。部署与验证细节见 `SERVER_RUNBOOK.md`。
- 2026-10-08 芭蕾布局修正已合入并部署，版本 `1.0.11.47`：会员卡类型点击即时切换；训练记录上排仅节数、下排仅时间，两排均含总量和三种分布；宽桌面趋势图左时间、右节数，窄屏单列。对应 `dash/index.html`、`dash/app.js`、`dash/styles.css` 与 `SPEC.md`；部署保护与检查结果见 `SERVER_RUNBOOK.md`。
- 2026-10-09 Owner 更正训练趋势图方向：当前目标是宽桌面左上课节数、右训练时间，窄屏节数在前、时间在后；上方统计卡仍为上排节数、下排时间。版本 `1.0.11.50` 的页面与规范以此为准。
- 2026-10-09 Owner 截图指定的三节 10 月 9–10 日晚课已逐节精确取消，独立闻道实时查询中的活动预约为空；芭蕾面板随后只读同步成功，`dataAsOf=2026-10-09T00:09:06+08:00`、待上课程 0。当前状态和核验顺序见 `SERVER_RUNBOOK.md`，后续查询仍须重新读取实时状态。
- `blog/`：`blog.maxnow.cn` 的公开博客发布层工作区，当前包含文章流首页、专题索引、分类二级页和方案说明页。
- 根目录：保留项目级文档、脚本、OpenClaw skill 和本地开发入口。

暂时不拆成独立 GitHub 仓库。只有当 blog 形成独立构建、独立部署和明显不同的发布节奏后，再考虑拆 repo。

### 1. 产品长期上下文

这些文件保存“MaxNow 是什么”和“为什么这样做”，其中 `CONTEXT.md` 主要服务于代理接力。

- `SPEC.md`：已经确定的产品定义、页面边界、数据契约和实现约束。
- `BALLET_GROWTH_SCORING.md`：芭蕾成长进度卡的独立计算标准，集中保存自动升班课次、规律 / 间歇口径与 Lv.1–Lv.10 课次门槛。
- `STYLE_CONTEXT.md`：Dash / Blog 的前端视觉上下文，记录品牌图标、圆角、hover、语义配色、豆奶展示和样式检查规则。
- `ROADMAP.md`：当前可执行路线图，保存 Now / Next / Later / Blocked / Done。
- `IDEAS.md`：尚未确定的想法、未来入口、待研究问题。
- `UPDATE_LOG.md`：重要产品方向、规则、结构变化的更新记录。
- `SERVER_RUNBOOK.md`：服务器 SSH、nginx、静态站部署和排障说明。
- `CONTEXT.md`：上下文地图，也就是当前这个文件。
- 公开博客方向：内容源在 personal-wiki，发布层规划在 MaxNow；当前推荐 `blog.maxnow.cn`，不放进 `dash.maxnow.cn` 一级导航。

维护方式：

- `CONTEXT.md` 主要面向 Codex / 代理接力，使用中文以便 Owner 随时检查。
- `SPEC.md`、`STYLE_CONTEXT.md`、`ROADMAP.md`、`IDEAS.md`、`UPDATE_LOG.md` 主要面向 Owner 和 Codex 共同阅读。
- Codex 或 Owner 可以更新。
- OpenClaw 日常任务不能修改这些文件。

文档职责判断：

- 当前 MD 文件不算冗余严重；它们分别承担规则、规格、路线、上下文、想法、更新记录、部署和服务器操作。
- 轻微重叠主要出现在 `SPEC.md` 和 `CONTEXT.md`：`SPEC.md` 写稳定产品规则，`CONTEXT.md` 写代理接手时需要知道的当前状态和文件地图。
- 前端视觉规则不要继续散落在聊天或 `CONTEXT.md` 段落里；稳定的样式口径写进 `STYLE_CONTEXT.md`。
- Home 主内容区的稳定版式是 `home-board` 两列外壳：左列为 `home-lane-primary`，右列为 `home-side-stack`。左列承载个人主任务和内容型长模块，当前包括 Token 热力格、Personal Wiki、待推进、AI 前沿和版本更新，其中版本更新固定放在 AI 前沿下方；右列只承载短扫读状态入口。`home-lane-signal` / `home-lane-rail` 在右列内只作为语义分组，视觉上展平成 widget 网格；`widget-compact` 占半宽，`widget-wide` / `mid-*` 占满右列。Home 不再保留单独“稍后留意”或“今日记录”卡片，待办线索进入待推进 / Roadmap，系统链路进入云服务 / 系统状态，静态项目原则进入规格、上下文或版本更新。所有首页模块必须先归入语义 lane，保留 `home-card-*` 语义类和 `data-card-size`，不能再用固定 `grid-area`、临时局部左右列、固定空白或强行二列 / 三列来拼卡片。
- 暂时不把文档移入 `docs/`，因为根目录文档更容易被 Owner 和代理第一时间发现；等文档数量继续增长后再考虑整理目录。

### 2. 代理执行上下文

这些文件告诉 Codex / OpenClaw 怎么工作。

- `AGENTS.md`：本仓库的通用代理规则。
- `openclaw/maxnow-dashboard/SKILL.md`：OpenClaw 更新 dashboard / ai-news 数据时的执行规则。
- `openclaw/last-30/SKILL.md`：OpenClaw 更新 Last-30 滚动记忆时的执行规则。
- `scripts/check.py`：本地一致性校验脚本。
- Dashboard 前端采用按页数据加载：启动先依据 URL hash 激活页面，当前 Home、豆奶、Token、芭蕾、Cloud 只读取各自数据组；生活和同行记入口下线后，其独立数据不由路由加载。60 秒内切页复用请求，超过窗口重新校验，手动刷新与 5 分钟自动刷新只强制更新当前页。不要恢复“先 `loadHomeData()` 再切页”的旧入口，也不要让 Cloud 复用整套 Home 渲染。
- 课程卡使用单一白色面板，标题栏右侧通过原生下拉框选择会员卡；窄屏选择器自然换到下一行。卡名与使用状态并排，开卡与到期日期使用次级文字，两项指标保留浅底与细进度条，计划结论改为分隔线下的紧凑说明。使用中卡优先，已失效卡靠后；选卡即时切换，触屏横向滑动和键盘左右方向键继续保留，并同步下拉选择。总次数缺失时不猜测已用课次或绘制虚假进度。
- `scripts/update_data.py`：统一数据更新入口；`runtime` 用于服务器定时刷新 wiki-todos、Ricky 旅行记录、生活页吃啥候选、天气、行情指数、系统状态和项目元信息，`wrap all` 重生成 wrapper，`project-status` 显式从 `ROADMAP.md` 刷新独立的 Home 项目状态数据。
- 芭蕾公开 read model 属于服务器权威运行时数据；部署不得宽泛恢复整个 `dash/data`，必须按 `SERVER_RUNBOOK.md` 成对保护并复核 `ballet.json` / `.js`，否则仓库兜底快照会覆盖真实训练记录。
- `scripts/sync_wiki_todos.py`：通过 GitHub CLI 读取 private personal-wiki 并刷新 `dash/data/wiki-todos.*`。
- `scripts/sync_system_status.py`：采集 nginx、HTTPS、git commit、磁盘、内存、11 个 Owner 可见数据源状态和关键自动化连续失败次数，只刷新 dashboard 的 `automation` / `system` 字段；Home 系统状态卡作为入口，云服务页复用同一份快照展示更完整的服务器状态。
- `scripts/sync_openclaw_usage.py`：只读服务器 `/root/.openclaw` 轨迹，生成 OpenClaw Token 用量账本和 OpenRouter 等价费用估算。
- `scripts/sync_codex_usage.py`：只读 `.codex/sessions` 中的 `token_count`、`turn_context.model` 和 `task_complete.duration_ms`，按累计快照增量和事件日期生成 Codex Token 用量与已完成任务活跃时长；同一会话树内去重分叉文件继承的历史，不导出 prompt / response 正文。
- `scripts/sync_token_usage.py`：合并 OpenClaw / Codex Windows / macOS / server 源账本，生成 Token 页面优先读取的统一总账。
- `scripts/report_codex_usage.ps1`：Owner Windows 本机的 Codex 用量上报脚本；只刷新并提交本机 `codex-usage.*` 源账本，推送后不再 SSH 触发服务器合并。
- `scripts/report_codex_usage_hidden.vbs`：Task Scheduler 使用的无窗口 launcher，通过 `wscript.exe` 以 window style 0 启动 PowerShell 上报脚本，避免瞬时命令行窗口。
- `scripts/install_local_codex_usage_task.ps1`：注册 Windows Task Scheduler 任务 `MaxNow-Local-Codex-Usage-Report`，默认每小时 `:02` 静默运行。
- `scripts/report_codex_usage.sh`：Owner macOS 本机的 Codex 用量上报脚本；只刷新并提交本机 `codex-macos-usage.*` 源账本，推送后不再 SSH 触发服务器合并。
- `scripts/install_local_codex_usage_launchd.sh`：注册 macOS launchd 任务 `cn.maxnow.local-codex-usage-report`，默认每小时 `:00` 运行。
- `scripts/refresh_token_sources_on_server.sh`：root 每小时 `:05` 刷新 OpenClaw 源账本，不提前拉取本机账本。
- `scripts/refresh_token_usage_on_server.sh`：服务器侧 Token 总账刷新脚本；拉取最新本机源账本，保护 `openclaw-usage.*` / `codex-server-usage.*` 运行态账本，并合并 `token-usage.*`；拉取前会临时备份全部 usage / project-meta 文件，拉取失败时原样恢复，不能把线上总账降级成仓库旧基线。
- `scripts/sync_weather.py`：从 Open-Meteo 的中国气象局 CMA / GRAPES 模型刷新北京市海淀区天气，写入 `dash/data/dashboard.*` 的 `weather` 字段，并用当前降水量修正漏报为云的天气码。
- `scripts/sync_market_indices.py`：从腾讯公开行情接口刷新纳指100、标普500、上证指数、深证成指和创业板指，生成 Home 市场涨幅卡读取的 `dash/data/market-indices.*`。
- `SERVER_RUNBOOK.md`：服务器操作和部署排障手册，改服务器前先读。
- 芭蕾 Fast Path 当前使用分批放课流水线，按周二至周六逐日处理，每天依次为 L2 → 软开 / 软开课 → L1.5；所有日期不区分老师，同一天同课型按开始时间排序。14:20 第一轮课表后只提前处理已发现的周二 L2，后台在第 2 / 6 / 10 秒继续刷新五个目标日期，等发现窗口结束后按稳定快照处理其余目标；真实预约 / 候补始终单线程，未知 mutation 不重复提交，只在第 0.8 / 2 / 4 秒追加限定日期的只读核验。配置与实现入口为 `config/ballet-booking-fast.json`、`scripts/book_ballet_fast.py`，生产操作以 `WENDA_BOOKING_AGENT.md` 和 `SERVER_RUNBOOK.md` 为准。
- 芭蕾周安排的“准备抢”卡显示工作日“18:40 后”和周六“19:10 前结束”。前端将旧缓存中的周六“全天”“18:00 前”和“18:00 前结束”统一显示为现行门槛。
- 芭蕾课表和周安排课程卡共享 500 毫秒悬停提示。周安排按日期、起止时间、课名与教室唯一匹配课表后补充人数和头像。头像来自日期页的同课报名区，随受登录保护的课表快照按源顺序发布。前端以课程容量为界展示「已预约」和「排队中」。旧快照无头像时仍显示课程详情，实时查询和抢课解析无需采集头像。

维护方式：

- 面向代理执行，可以使用英文。
- 规则要短、明确、可执行。
- 当产品边界变化时，要同步更新这些文件。

### 3. 每日状态上下文

这些文件驱动当前网页。

- `dash/data/dashboard.json`：人工个人状态、日常记录、系统状态、历史 Token 字段、Home 天气卡和 Home 时间卡片的手动特殊日期列表。
- `dash/data/dashboard.js`：从 `dashboard.json` 生成的浏览器 wrapper。
- `dash/data/ai-news.json`：首页展示用的外部 AI 输入，取免费 AI 外部信号中的 0-3 条高相关内容。
- `dash/data/ai-news.js`：从 `ai-news.json` 生成的浏览器 wrapper。
- `dash/data/wiki-todos.json`：从 private personal-wiki `wiki/tasks/todo.json` 同步而来的近期待办只读缓存。
- `dash/data/wiki-todos.js`：从 `wiki-todos.json` 生成的浏览器 wrapper。
- `dash/data/openclaw-usage.json`：OpenClaw 每日 token 用量、按模型 / 任务拆分和 OpenRouter 等价费用估算。
- `dash/data/codex-usage.json`：Windows 兼容本机 Codex 每日 token 用量、按模型 / 任务拆分；来源为本机 `.codex/sessions` 的 `token_count` 事件。
- `dash/data/codex-macos-usage.json`：macOS 本机 Codex 每日 token 用量、按模型 / 任务拆分；来源为 macOS 本机 `.codex/sessions` 的 `token_count` 事件，分叉 session 的继承历史不重复计入。
- `dash/data/codex-server-usage.json`：服务器 Codex 停用前的历史用量快照，保留用于统一总账。
- `dash/data/token-usage.json`：OpenClaw / Codex 合并后的统一 Token 总账，Token 页面优先读取它。
- `dash/data/*-usage.js`：从对应 usage JSON 生成的浏览器 wrapper。
- `dash/data/market-indices.json`：Home 市场涨幅卡片的只读指数缓存，由 `scripts/sync_market_indices.py` 从腾讯公开行情接口生成，只保存点位、涨跌、涨幅、更新时间和压缩后的日内走势点。
- `dash/data/market-indices.js`：从 `market-indices.json` 生成的浏览器 wrapper。
- `dash/data/project-meta.json`：MaxNow 当前版本、部署说明和版本更新摘要，由 `scripts/sync_project_meta.py` 从 `VERSION`、Git 状态和 `UPDATE_LOG.md` 生成。
- `dash/data/project-meta.js`：从 `project-meta.json` 生成的浏览器 wrapper。
- `dash/data/project-status.json`：从 `ROADMAP.md` 显式生成的 Home 项目主线和待推进事项，附带来源时间、生成时间、过期阈值和内容指纹。
- `dash/data/project-status.js`：从 `project-status.json` 生成的浏览器 wrapper。
- `dash/data/dounai_checkin.json`：豆奶每日签到记录、账号余量快照、账号日均可用历史和直接流量使用记录，由 OpenClaw / root 侧豆奶自动化更新；Home 只读展示今日流量、今日豆丁、今日账号有效期延长时长、累计签到天数、累计流量和累计账号有效期延长时长，并作为豆奶详情页入口。豆奶详情页展示近 30 天实际使用流量、账号日均可用、签到流量和签到时长折线图，以及剩余流量、有效期和每日可用预算。2026-07-05 已接入 `dounai.pro/user/trafficlog` 只读抓取：`traffic_usage.daily` 保存豆奶页面直接展示的近 7 天真实使用量，`traffic_usage_history` 会随同步累积最多 60 天；00:05 traffic-only closeout 会排除当天，只保留已完成日期用于近 30 天实际使用图。
- `dash/data/ricky.json`：同行记页面的只读数据源，由 `scripts/sync_ricky_travel.py` 从 personal-wiki `wiki/relationships/ricky-travel.json` 生成，维护“我和 Ricky”的世界地图点位、地点、旅行记录、统计和可选照片 / 来源链接。
- `dash/data/ricky.js`：从 `ricky.json` 生成的浏览器 wrapper。
- `dash/data/life-foods.json`：生活页“吃啥”随机选择器的只读候选数据，由 `scripts/sync_life_foods.py` 从 personal-wiki `wiki/life/food-picker.md` 生成。
- `dash/data/life-foods.js`：从 `life-foods.json` 生成的浏览器 wrapper。
- `dash/data/ballet.json`：芭蕾页面与 Home 摘要读取的脱敏 read model，保存同步状态、累计 / 月度 / 年度聚合、实际上课记录、预约 / 候补与取消截止、本周日期范围、课程卡预测、周课表。顶部训练概览由浏览器从脱敏实际上课记录计算，并以 `dataAsOf` 为截止点排除未来预约、候补和尚未结束的课；Owner 确认已经转出且未实际上课的 2026-08-18 19:45–21:15 大教室芭蕾 L1 也按单课精确键从公开历史与所有统计中排除，2026-12-07 19:45–21:15 张瀚泽的大教室芭蕾 L2 采用同一排除规则。脱敏的 transferredRecords 专供周安排和课表显示已转出。私有账本继续保留闻道源事实。课表通常为本周 7 天；周日 14:30 只读同步拿到下周课程后变为本周日 + 下周 7 天。周安排以小时为标尺并按实际起止分钟定位课程；整周至少连续 60 分钟无课时按真实分钟边界压缩，空档内只保留首个完整整点标签，时间轴末端停在最后一节真实结束分钟。每天固定分为大教室 / 小教室两列，同教室重叠课程只在对应教室列内继续分轨；当天无课的单间教室列自适应收窄，把宽度留给有课教室。宽桌面七天直接平铺，窄屏只在周安排内部横向浏览，页面自身不溢出。不保存 Cookie、会员卡号、会员标识、源记录 ID 或原始响应。
- 周安排的数据合并边界：Fast Path `lastRun.records` 仅用于业务同步尚未追上的即时状态；当 `ballet.json` 成功快照更新得更晚时，周安排只保留其中仍可由当前预约 / 候补、Owner 课表状态或完成记录确认的课程，避免取消课程被旧抢课状态复活。
- `dash/data/ballet-session.json`：Cloud 页“芭蕾 Session 实验”折叠详情的本地 / Git 安全 fallback；生产同 schema 状态由专用非 root 用户写入 `/var/lib/maxnow-ballet-session-status/public`，经已有登录校验的 nginx alias 提供。它只保存已确认时长、时间、间隔、样本计数和安全状态；不改变 `ballet.json` 的课程新鲜度，也不保存 Session、指纹、unit、日志路径或响应摘要。
- `dash/data/ballet-booking-fast.json`：芭蕾“抢课”工作区与 Cloud 自动抢课运维卡共用的安全 fallback；生产状态由周日 fast-path service 写入独立 public 目录，经登录校验和 `no-store` exact alias 提供。芭蕾页用它渲染累计已抢到、累计候补、历次真实执行关键路径平均耗时、本次关键路径耗时和本次总体结果；私有状态保存每次执行的时间与关键路径耗时，公开状态只发布平均值、样本数和最后一次安全结果。累计值分别读取 `totalBooked` / `totalWaitlisted`，不与 `ballet.json` 当前未来预约 / 候补列表数量混用。Cloud 读取启用状态、优先级、上次 / 下次执行和累计数；该数据不作为课程余位事实源。
- `dash/assets/ballet-week-cover/digits/`：芭蕾小红书周记录封面的长期手绘数字资产。`digit-0.png` 至 `digit-9.png` 是统一酒红色、统一高度与基线的透明 PNG，宽度按字形自然变化；`manifest.json` 保存脚本拼接所需尺寸，`digits-preview.png` 只用于验收。数字资产不依赖系统字体，也不要求每周重新生成图片。
- `dash/data/ballet.js`：从 `ballet.json` 生成的浏览器 wrapper。
- `dash/login.html` / `dash/login.js`：MaxNow 私人访问入口；只提交用户名和密码到同源 `/auth/login`，不在浏览器保存或读取会话 Cookie。
- `scripts/maxnow_auth_service.py`：服务器本机认证服务；读取 htpasswd、签发和校验 7 天 HttpOnly 会话，不读取 Dashboard 数据。
- `server/maxnow-*`：systemd、nginx 限速、认证 location 和站点配置的仓库内可复现模板。
- `scripts/sync_wiki_todos.py`：通过本地或服务器 `gh` 登录态刷新 `dash/data/wiki-todos.*`，避免前端暴露 GitHub token。
- `scripts/sync_ricky_travel.py`：通过本地相邻 personal-wiki checkout 或服务器 `gh` 登录态读取 `wiki/relationships/ricky-travel.json`，刷新 `dash/data/ricky.*`。
- `scripts/sync_life_foods.py`：通过本地相邻 personal-wiki checkout 或服务器 `gh` 登录态读取 `wiki/life/food-picker.md`，刷新 `dash/data/life-foods.*`。
- `scripts/sync_ballet.py`：只访问已确认的闻道业务只读页面，从服务器私有 canonical ledger 增量去重并刷新脱敏 `dash/data/ballet.*`；同时读取预约、候补、上课记录、课程卡概览和严格日期路径的周课表。上课历史首屏少于累计数时只调用官方脚本声明的固定分页 POST；摘要行必须按日期与课程名唯一命中既有私有账本，不能据此新建或猜测详情。活动预约则校验预约页声明的总数、`customerid` 与固定 `newbookrecord` contract，读取全部分页、按源记录 ID 合并去重并筛出预约 / 候补后才读取详情；该读取器同时供实时查询和 Fast Path 复核使用。同步不调用预约、取消、候补或转课写接口。
- `scripts/query_ballet_live.py` / `scripts/run_ballet_live_query.sh`：面向对话请求的实时只读入口。通过临时 systemd unit 解密服务器 host-bound PHPSESSID，按课表、当前预约、上课记录或课程卡最小范围直接读取闻道并输出脱敏 JSON；上课记录可使用同一固定分页 POST，但若查询范围包含只有摘要、没有详情 ID 的旧记录则失败关闭；当前预约使用共用分页读取器，不再受首页 10 条限制。不读取或写入 Dashboard 缓存与服务器私有账本。
- `scripts/book_ballet.py` / `scripts/run_ballet_booking.sh`：Owner 当前请求中明确指定课程后的实时预约入口。只接受日期、起止时间、课程名、老师和教室精确匹配，统一预检后按输入顺序逐节提交并实时复核；不使用 Dashboard 缓存，不输出源 ID，不盲目重试未知结果。
- `scripts/cancel_ballet.py` / `scripts/run_ballet_cancellation.sh`：Owner 当前请求中明确指定活动预约后的单课取消入口。使用保存的服务器 Session 精确匹配日期、起止时间、课程名、老师和教室，校验详情页官方取消 contract，以非变更 `check_cancelrules` POST 预检；execute 重检后最多一次 `do_cancel`，再实时确认目标已从活动预约消失。未知 mutation 不重试，不输出预约记录 ID、响应正文或凭据痕迹。
- `scripts/book_ballet_fast.py` / `server/maxnow-ballet-booking-fast.*`：周日 14:20 无人值守自动抢课关键路径。14:19:35 启动并预热，放课后动态扫描周二至周六，不再依赖每周固定时间表；周二至周五只处理 18:40（含）后开始的课，周六只处理结束时间严格早于 19:10 的课，19:10 整结束也排除。所有标准芭蕾 L1.5、标准芭蕾 L2 与课程名严格等于“软开”或“软开课”的课程进入目标，软开专项、软开-胯和周一、周日课程明确排除。按周二至周六逐日处理，每天依次为 L2 → 软开 / 软开课 → L1.5；所有日期不区分老师，同一天同课型按开始时间排序。五天课表最多 3 路并发读取，课程卡与规则最多 2 路并发预检并设 15 秒有效期，HTTPS 保持最多 3 条 keep-alive 连接，真实 mutation 始终严格串行；最终核验先用共用活动预约读取器翻完预约页，再对目标日期详情最多 3 路并发读取，因此首页之后的候补也能被确认。老师不进入 occurrence 幂等键、筛选或排序；同一日期、课程名和时间直接按大教室优先、小教室兜底并要求唯一命中。目标课可预约则预约、仅可排队则候补，已预约 / 已排队不重复提交；可确认未产生 mutation 的临时失败最多重试 3 次，mutation 结果未知不重复提交但不阻止后续课程，全部结束后统一核验 booked / waitlist。每次真实执行把 `attemptedAt + criticalPathMilliseconds` 追加到私有耗时历史，公开状态只发布样本数与平均值；私有幂等状态和公开脱敏状态继续分目录保存。抢课单元已移除 `OnSuccess` / `OnFailure` 即时同步钩子；只在周日 14:30 由独立 rolling timer 刷新整体业务数据。页面进入与手动刷新仍走 full service，失败不覆盖抢课单元结果。
- `WENDA_BOOKING_AGENT.md`：闻道抢课相关任务的专用 Agent 入口。`AGENTS.md` 只做条件路由；专用文件维护服务器 Session 优先、官方协议只读确认、最小单次 mutation、独立实时复核与交互登录降级边界。任何相关脚本、runner、配置、systemd 入口或协议边界变化必须在同一分支同步更新该文件。
- `openclaw/maxnow-ballet-live/SKILL.md`：芭蕾数据询问、显式预约和自动抢课状态的强制路由。课程数据仍要求 `source=wenda-live`、`live=true` 和当前 `fetchedAt`，失败时禁止回退缓存；自动抢课状态只允许回答计划和结果，不得替代实时课程余位。
- `scripts/sync_weather.py`：抓取北京市海淀区天气、温度、当前降水、高低温和天气图标类型，只刷新 dashboard 的 `weather` 字段。
- `scripts/sync_market_indices.py`：抓取国内外指数行情和 1 日 5 分钟走势，刷新 `dash/data/market-indices.*`；接口失败时保留旧缓存并标记 `stale`。
- `scripts/sync_ai_last30.py`：抓取免费公开 AI 信号源，按正式发布 / 客户案例等事件类型排序，生成中文事实标题与摘要，并跨“最新 / 本周 / 近 30 天”去重；采集脚本本身不调用模型，不消耗 token。

维护方式：

- OpenClaw 日常任务可以更新。
- 每次更新后必须校验 JSON，并重新生成对应 `.js` wrapper。
- 这里保存“今天要看的状态”，不要塞长期产品讨论。
- Home 顶部天气卡读取 `dash/data/dashboard.json.weather`，展示在小日历左侧；前端不直接请求外部天气接口。
- private personal-wiki 待办不能由前端直接读取；需要先运行 `python scripts/update_data.py runtime` 或 `python scripts/sync_wiki_todos.py` 生成 MaxNow 本地缓存。
- 服务器已安装并授权 GitHub CLI，账号 `V-ioi-V` 可读取 private personal-wiki；服务器上已验证 `python3 scripts/sync_wiki_todos.py` 能成功生成待办缓存。
- 系统状态可以由 `python scripts/sync_system_status.py` 自动采集，但它只能更新 `automation` 和 `system`，不能覆盖今日判断、当前主线、待推进事项或日常记录。
- 天气可以由 `python scripts/update_data.py weather` 或服务器 `runtime` 定时刷新，数据源是 Open-Meteo 的 CMA / GRAPES 模型。
- 市场涨幅可以由 `python scripts/update_data.py market-indices` 或服务器 `runtime` 定时刷新，数据源是腾讯公开行情接口；前端只读 `dash/data/market-indices.json`，不直接请求第三方行情接口。
- OpenClaw 用量可以由 `python scripts/update_data.py openclaw-usage` 刷新。脚本读取 OpenClaw trajectory 中的 `usage.input`、`usage.output`、`usage.cacheRead` 和 `usage.total`，按 Asia/Shanghai 日期聚合；费用字段使用 OpenRouter 当前或缓存价格估算，不能当作真实供应商扣费。服务器 root crontab 的 `MAXNOW-TOKEN-SOURCE-REFRESH` 每小时 `:05` 刷新 OpenClaw 来源账本，日志写入 `logs/token-source-refresh.log`。
- MaxNow 版本号由根目录 `VERSION` 手动维护，格式为 `x.x.x.xx`；`python scripts/update_data.py project-meta` 会刷新 Home 的版本与版本更新模块。任何已完成的 Owner 可见或运维相关改动都要升版本：小 UI / 文案 / 布局调整、新页面能力、新数据源和新自动化默认升最后两位；重要功能模块稳定落地升 patch；大版本阶段切换升 minor / major。
- Windows / macOS Codex 从 `.codex/sessions` 读取 token、模型和 `task_complete.duration_ms`；活跃时长只统计已完成任务，排除用户停留、休眠和轮次之间的空闲时间，不导出对话正文。
- Token 自动化使用同一固定小时周期：macOS `:00`、Windows `:02`、root OpenClaw 源采集 `:05`、ubuntu ledger merge `:10`。本机任务继续使用专用 main clone；Git HTTP 低速边界和 SSH keepalive 防止 `git pull` / `push` 无限挂起，Windows 任务最长运行 10 分钟。Windows / macOS 上报若因并发 push 留下本地生成提交，只在提交标题和文件边界都确认属于对应任务时自动回到最新 `origin/main`、重新生成并最多重试 3 次；若上次运行只留下对应的未提交 usage 生成文件，也会在确认没有越界改动后恢复并重新生成。Windows PowerShell 上报必须逐步检查 Git / Python 原生命令退出码，不能仅凭脚本走到末尾判定成功；人工提交或其他文件改动一律阻断自动 reset / restore。
- 服务器 root crontab 使用 `MAXNOW-TOKEN-SOURCE-REFRESH` 和 `/tmp/maxnow-token-source-refresh.lock`，日志写入 `logs/token-source-refresh.log`；ubuntu crontab 使用 `MAXNOW-TOKEN-USAGE-REFRESH` 和 `/tmp/maxnow-token-usage-refresh.lock`，每小时 `:10` 通过仓库专用只读 GitHub SSH deploy key 拉取并合并总账。总账拉取对并发 Git 引用更新等瞬时失败最多尝试 3 次；持续失败会从临时备份恢复拉取前全部 usage / project-meta 文件后退出，不得留下仓库旧基线。
- `dash/data/token-usage.json` 是 Token 页统一入口；OpenClaw、Codex Windows / macOS、Codex server 和后续其他来源都应合入这个总账。Token 页 `1d` 按当前浏览器本地日期 00:00 起算，`7d` / `30d` 包括今天在内的最近 7 / 30 个自然日；来源费用面板和模型占比、调用消耗同层并列展示，并且来源 token、费用和 runs 跟随当前范围更新。页头展示各来源账本的最后更新时间。
- 2026-07-10 起，Dash Home 首批读取 dashboard / project-status / last-30 / wiki-todos / dounai_checkin / market-indices / project-meta 小数据并渲染；Token 总账、Ricky、生活页数据和 Leaflet 地图资源按当前视图需要再加载。`.js` wrapper 仍由脚本生成并校验，但主要作为数据一致性和静态兜底资产，不要重新放回首屏同步脚本列表。
- 2026-07-08 起，Home 状态条下方主内容采用统一 `home-board` 两列版式：左列 `home-lane-primary` 放 Token 热力格、Personal Wiki、待推进、AI 前沿和版本更新，版本更新固定排在 AI 前沿下方；右列 `home-side-stack` 视觉上是 widget 网格，按优先级放市场涨幅、今日 Todo、近期用量、豆奶和系统状态。两列外壳负责大块对齐，左列负责吸收内容型长模块，右列 widget 卡型负责半宽 / 满宽短状态入口，避免左列空着而右列继续下排，也避免所有卡片被二列布局拉成大卡。后续新增 Home 卡片必须先选 lane，再选 `wide-short` / `wide-tall` / `mid-short` / `mid-tall` / `widget-compact` / `widget-wide` 卡型。
- 2026-07-10 线上已部署提交 `538dc40`，AI 前沿功能版本为 `1.0.3.00`、Dash 缓存为 `styles.css?v=128` / `app.js?v=110`；部署前完整备份并暂存服务器运行数据，只恢复不与 AI 前沿冲突的 dashboard、豆奶、行情、同行记和 Wiki Todo，随后重新生成 `ai-news.*`、`last-30.*` 与 `project-meta.*`。
- 豆奶签到展示只读取 `dash/data/dounai_checkin.json` 中的流量、豆丁、时长、累计签到天数、账号余量快照、账号日均可用历史、直接流量使用记录和近 30 天 records；豆丁只进入 Home 摘要，不进入豆奶详情页展示口径，不要在 MaxNow 前端增加签到写入、账号操作或 cron 管理。真实流量消耗优先使用 `traffic_usage_history`，不要再用账号余量快照差分作为主口径；余量差分只可作为缺数据时的估算说明。
- 同行记页面只读取 `dash/data/ricky.json`，不在前端编辑、不回写 personal-wiki、不依赖外部在线地图服务；事实来源归 personal-wiki 的 `wiki/relationships/ricky-travel.json`。
- 生活页“吃啥”只读取 `dash/data/life-foods.json`；前端允许本次会话内临时勾选 / 取消勾选和随机，但不回写 personal-wiki，候选长期来源归 `wiki/life/food-picker.md`。
- 服务器上的豆奶签到由 root/OpenClaw 侧脚本维护；`/root/.openclaw/gen_checkin_data.py` 会把生成结果同时写入 `/root/MaxNow/dash/data/dounai_checkin.json` 和线上部署目录 `/var/www/maxnow-dashboard/dash/data/dounai_checkin.json`。线上页面读取后者。2026-06-21 已扩展该脚本，让它用现有豆奶登录态只读抓取账号有效期和余量快照，并按日期维护 `account_history`；2026-07-21 起，余量优先从现有订阅的 `subscription-userinfo` header 读取字节级 `total / upload / download` 后计算，数据只保存精确字节、换算值和 `byte` 精度标记，绝不保存订阅地址或令牌，响应头不可用时才降级到面板两位 TB / GB 标签。2026-07-26 起，日均预算改用快照时刻到有效期的 `remaining_days_exact` 精确剩余时长计算，`days_remaining` 只作整天摘要，避免签到延长有效期后整数分母未变化造成预算曲线假下降。2026-07-05 已继续扩展脚本，读取 `/user/trafficlog` 的近 7 天真实使用量并合并到 `traffic_usage_history`，同时读取 `?ajax=1` 的近 12 小时节点活跃分布；同日新增 root cron `MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT`，每天 00:05 执行 `gen_checkin_data.py --traffic-only --exclude-today`，专门更新昨天及更早的真实使用量。2026-07-06 已确认豆奶脚本依赖 root 的 Playwright `chromium_headless_shell-1208`；清理服务器浏览器缓存后需要运行 `python3 -m playwright install chromium` 并做 headless launch smoke test，补签应优先用不发通知的 `/root/.openclaw/daily_checkin.sh`。

- 2026-09-08 已修复豆奶 HTTP 401、空流量行和账号关键字段缺失被误判成功的问题：抓取失败必须保留最后有效数据、标记 `stale / last_error` 且不得推进伪成功时间；登录态可用服务器既有账号密码配合人工图形验证码刷新。豆奶签到页另有独立计算验证码，Owner 决定以后手动签到；root crontab 已移除 09:00 签到预检与微信提醒，只保留 00:05 的只读日结。该日结会从 `/user/record` 回读 Owner 手动签到结果，从 `subscription-userinfo` 的 `expire` 更新账号到期时间，并抓取昨天及更早的真实流量；不得提交签到、消耗验证次数或发送签到提醒。2026-09-08 已回读当天 20:03 的 865 MB / 1 豆丁 / 1.07 小时记录，累计恢复为 62 天，账号与流量状态均恢复正常。

### 4. AI 前沿简报与滚动记忆

这是 Last-30 当前定位：保存最新、本周和近 30 天的 AI 前沿正式发布。它不是 MaxNow 内部项目日志、英文 RSS 搬运或关键词观察报告；只保留模型、API、Agent、开发者工具、成本和重要研究的实质变化。

已经新增：

- `dash/data/last-30.json`
- `dash/data/last-30.js`
- `openclaw/last-30/SKILL.md`

它负责保存：

- 最新发布：最近 3 天最重要的 1-3 条正式发布。
- 本周前沿：补充最新发布未覆盖的本周高信号事项。
- 近 30 天关键进展：展示具体里程碑，不展示自动关键词分类。
- 中文事实标题和具体能力 / 开放范围摘要；官方英文标题保存在 `originalTitle` 便于追溯。
- 需要继续观察或 Owner 确认的信号。

维护方式：

- 免费版由 `scripts/sync_ai_last30.py` 抓取官方 RSS / 博客、GitHub releases、Hacker News、GDELT、arXiv 等免费公开源，写入 `dash/data/ai-news.*` 和 `dash/data/last-30.*`。
- 服务器已通过 `ubuntu` 用户 crontab 接入 `MAXNOW-AI-LAST30-SYNC`：每天服务器本地时间 00:00 运行 `python3 scripts/update_data.py ai-last30`，日志写入 `/var/www/maxnow-dashboard/logs/ai-last30.log`。
- 脚本先做本地抓取、事件类型与优先级判断、主题去重和中文事实摘要，不调用模型；采集本身不消耗 token。
- 如果让 OpenClaw 二次总结，只应喂少量候选，避免把新闻全文直接交给模型。
- X / Twitter 官方 API 暂不接入，除非 Owner 明确批准付费 API 和博主白名单。
- 每条记录尽量带来源、日期、官方链接和 `originalTitle`；前端只显示来源与日期，不显示内部置信度。
- “最新 / 本周”优先模型发布、API / Agent 能力、价格与开放范围；客户案例、合作、泛采用、纯 SDK 版本号和 updated packages 不进入主列表。

### 5. 公开博客上下文

公开博客属于 MaxNow 的公开表达方向，但不属于 `dash.maxnow.cn` 的私人状态工作站本体。

当前方案：

- 域名：`blog.maxnow.cn`。
- 主域名 `maxnow.cn` 继续保留给未来公开主页或个人入口。
- 内容源：private personal-wiki 的 `raw/blog-vioiv`，当前包含旧 Hexo Markdown 211 篇和缓存图片 167 个。
- personal-wiki 负责原始归档、隐私判断、发布筛选和长期知识归属。
- MaxNow 仓库负责公开发布层：构建脚本、文章数据、静态页面、标签、归档、RSS、部署说明和 dashboard 状态入口。
- `blog/index.html` 是当前博客文章流首页预览页，不是自动构建产物。
- `blog/random-articles.js` 让 Blog 首页可以从四个专题分类二级页的现有文章卡片里随机抽取一批文章预览，不新增后端或数据库。
- `blog/topics.html` 是当前博客专题索引页，用于确认“分类总览 -> 分类二级页 -> 返回专题索引”的浏览体验。
- `blog/overview.html` 是当前博客归档总览页，作为左侧独立 tab 展示文章数、图片数、分类数和发布状态；不要再把这些统计做成文章页或专题页 sidebar 信息卡。
- `blog/topic-*.html` 是当前专题分类二级页预览；页面通过 `blog/topic-tags.js` 在分类内生成细分标签索引，并把文章按主标签分组展示。
- `blog/post-preview.html` 是临时文章详情页预览；当前使用 `20200403-以太网、IP、TCP、UDP头部格式.md` 的正文做真实内容样例，后续真实构建时再替换为每篇文章自己的 slug 页面。
- 文章详情页会通过 `from=articles` / `from=topics` 保留入口来源：从文章流进入时高亮 `文章`，从专题分类进入时高亮 `专题`，返回按钮也回到对应上一级。
- `blog/preview.html` 是博客方案说明页，不是正式线上入口。
- 博客左侧导航当前为 `文章 / 专题 / 总览` 三个同级 tab；`文章` 看时间流，`专题` 进分类，`总览` 看归档统计。
- Dash 和 Blog 当前视觉基调统一参考轻量用户中心风格：白色 sidebar、浅蓝灰背景、柔和白卡片、淡边框、彩色图标入口和稳定系统字体；不要回退到深色重阴影或外部 Web Font 依赖。
- Dash 和 Blog 当前页卡圆角基准为 14px，内部小图标容器约 12px；豆奶顶部参数使用小 SVG 图标加语义色，不要回退到纯文字参数块。详细前端样式规则以 `STYLE_CONTEXT.md` 为准。
- MaxNow 正式品牌图标使用 Owner 于 2026-06-21 确认的深蓝 `M/N` 标识，资产为 `dash/assets/maxnow-icon.png` 和 `blog/assets/maxnow-icon.png`；左侧品牌区使用 28px 无底框小图标并只显示 `MaxNow`，不要再回退到旧的浅蓝 `M` SVG 或在 Blog 品牌区显示 `blog.maxnow.cn` 副标题。

维护边界：

- 不从公开前端直接读取 private personal-wiki。
- 不把所有旧文一次性公开发布；先通过 public / published 标记或发布 manifest 筛选。
- `dash.maxnow.cn` 顶部右侧可放一个指向 `blog.maxnow.cn` 的弱外部链接；左侧导航只保留 Dash 内部页面。页面内最多展示发布进度、待筛选数量和最近发布摘要。

### 6. 芭蕾学习模块上下文

- 周安排左侧时间轴已移除压缩空档起始时间和底部末课结束时间两个冗余标签；压缩结构、精准收口、普通整点与课程卡完整时间均保留。
- 训练记录采用一条累计 / 月均 / 周均 / 其中手动补录摘要，下方课程类型、课程级别、授课老师三列仅展示一次，每行同时保留节数和小时。三组独立选择“按次数 / 按时间”，默认次数降序，次级指标作为同值排序；进度条对应当前所选指标，级别同值沿用既有顺序。范围切换保留各组排序选择。全部显示均值与手动已上课子集，本月 / 今年只显示范围累计与既有趋势图（节数左、时间右）；未确认的手动待上课不进入统计。上课次数和时长均按首次上课日至最近成功同步日覆盖的自然周、自然月求平均。周一至周日为一周，每个公历月为一个月。首尾不足一周或一个月也各算一期，包含没有上课的周和月。摘要桌面四组、中屏两列；分布桌面三列、860px 以下单列。内部取消小卡边框与上浮，外层继承 panel hover / focus / transition，排序按钮保留键盘焦点反馈，手机不得整页横向溢出。

Owner 已开始在 MaxNow 落地芭蕾模块。产品定义从原来的“远端自动约课”扩展为“学习记录 + 课程计划 + 受控约课”：

- 闻道微信公众号 H5 提供课程表、当前预约、候补 / 余位、上课记录和会员课次等机器事实；已验证课程、预约和上课记录可以分别读取。
- personal-wiki 负责当前级别、阶段目标、课堂笔记、老师纠正、动作标签、练习记录和 Owner 人工判断；MaxNow 只做单向同步与只读展示。
- 芭蕾成就位于顶部概览与课程计划之间，全部训练、芭蕾专项和各课型各有节数与课时两张卡。卡片复用训练概览的已完成历史和同步截止时间，按上课结束时间顺序累计并记录首次达到各档位的日期，展示时按每张卡各自已达档位降序。芭蕾专项只汇总 L1、L1.5、L2、L3、L4。横叉、竖叉为只读成就，收到 Owner 完成确认后更新 `dash/app.js` 中的日期。软开 100 节奖励继续使用成就专用 localStorage 键。
- 芭蕾成就的 11 组插画由课型和指标共同决定。节数使用 `achievement-pixel-{name}.webp`，课时使用 `achievement-pixel-{name}-hours.webp`。横叉和竖叉仍使用各自动作图。见[配图验收记录](qa-concerns.md#芭蕾成就配图)和[升级提示验收记录](qa-concerns.md#芭蕾成就升级提示)。 顶部概览和成就字号见[排版验收记录](qa-concerns.md#芭蕾概览与成就排版)。
- 芭蕾等级机制的唯一人类可读协议放在独立的 `BALLET_GROWTH_SCORING.md`，课程指南提供课程路径与成人建议课次。顶部右侧固定使用两张独立面板，成长等级在上、课程等级在下。蓝色“课程等级”显示当前级别已完成课次 / 目标课次和距离下一课程级别的剩余课次，达到当前采用目标后自动升级且不因后续训练频率下降而回退；紫色“成长等级”只按全部实际上课数量推进，规则内部与页面都使用 `Lv.1–Lv.10`。页面标题只显示当前 `Lv.N`，下方展示本级进度与距离下一等级的剩余课次，不在标题重复下一等级，也不铺开全部十级；Lv.10 在累计 200 节时达成。十张透明 PNG 小天鹅成长状态依次模拟灰色绒毛雏鹅、灰白换羽和白色成年天鹅，宠物固定在成长等级面板右上角，与进度条区域分离；前端先把小天鹅舞台与 `Lv.N` 按中心线排列，再按每张素材的透明像素可见中心做百分比光学位移，使可见主体中心与文字中心一致。任何升班课次 / 规律判定 / 成长等级门槛变更，都必须在同一分支同步修改 `dash/app.js`、`BALLET_GROWTH_SCORING.md` 和 `UPDATE_LOG.md`；`scripts/check.py` 对代码常量、成长素材与独立文档表格做一致性校验。
- 课表课程色只表达课型，Owner 预约状态通过同色三档实心底表达：普通保持浅色、排队为中深色、已预约与已上完为明显深色，不能依赖小徽标才能分辨；状态徽标仍使用独立语义色。
- 课表课程卡始终保留课程名后的独立老师行，包括中等桌面、60 分钟紧凑卡和重叠窄卡；起止时间也必须完整显示，不能被状态徽标挤成省略号。宽卡让完整时间与状态同排，中等桌面紧凑卡空间不足时把状态放到时间下一行；人数 / 排队仍可优先压缩。这个显示规则与自动抢课是否限制老师相互独立。
- 芭蕾数据由服务器隔离采集器生成脱敏 read model，前端不直连闻道、不回写 personal-wiki，也不因打开页面而触发请求或预约。
- 实际上课历史的老师字段按 Owner 口径归一化：闻道为空时默认补为“李俊”；2026-07-30 18:45–19:45 软开课明确校正为“王嘉豪”，2026-08-07 19:45–21:15 芭蕾 L1 明确校正为“张瀚泽”。闻道明确姓名与其他 Owner 手工补录保持原值。实时上课查询和 Dashboard 同步共用该规则，未来课表、当前预约和候补不使用默认老师或历史校正。
- 独立 `secondary-view` 页面名称“舞蹈”、副标题“课程与进度”，入口位于 Token 与云服务之间；当前完整顺序为首页 → Token → 舞蹈 → 云服务。页面使用粉玫瑰 + 白卡语义但不另做宣传型视觉；导航图标用舞鞋而非心形。
- 周安排固定提供两周前、上周、本周、下周、两周后五周窗口，默认本周并在窗口两端禁用对应箭头。过去周从脱敏上课历史读取，当前与未来周合并预约 / 候补及 Owner 课表事实；所选未来周没有真实课程、但 Fast Path 已发布日期属于该周的目标且尚无同周结果时，使用这些公开目标显示“准备抢”，不再限定固定下周。真实事实始终优先，且没有公开目标时不自行伪造未知课程。
- 李俊芭蕾视图的信息顺序是：顶部概览（训练概览 + 课程卡 + 成长 / 课程等级）→ 芭蕾成就 → 课程计划 → 完整本周课程表 → 训练记录。课程计划宽桌面左侧“课程预约”占三分之一，右侧使用独立自然高度容器：顶部“抢课助手 / 本次抢课”严格各半，两块外框与两边各四张内部统计卡均同宽同高且不保留额外底部 margin；下方紧接占满右区的“周安排”，不会再被左侧长预约列表强制拉高或推远。课程预约按完整自然日保留最近三个有课日期，并用课表 Owner 状态补齐当天已经开始、因而退出 upcoming 的课程；只剩当天已预约课表事实且取消字段已退出快照时，页面显示已过可取消时段 / 课程已结束，不伪造截止时间。周安排按日期、时间与标准课型语义去重，真实课程复用完整课表的左侧时间轴、空档压缩、分钟定位和课型色；每个日期再固定拆成“大教室 / 小教室”两个子列，真实课程按教室落位，同教室冲突才分轨，卡内不重复教室名并以紧凑字号保留课程名、老师、时间和状态。压缩空档左侧只显示起始整点，不显示范围或下沿结束整点，时间轴在全周最后一节课的准确结束分钟收口，底部重复课型图例和说明已移除。Fast Path 泛化名称不能与预约快照重复成两节。所选未来周无真实课程时，按日期匹配的公开目标仍显示规则与小字号执行优先级。训练记录固定最后，仅按本月 / 今年 / 全部筛选，时间和节数同时展示，历史列表已移除。
- 桌面周课表的日期边界和同日教室边界都使用 `1px` 细线，日期线以稍深暖灰粉、教室线以接近背景的浅灰粉形成自然层级；移动端继续由逐日卡片承担日期分组。
- 芭蕾内容不并入“生活 / 吃啥”。Home 只显示下一节课、本周进度和状态；芭蕾页承载课程与学习业务；Cloud 承载采集、自动抢课运行态和 Session 实验详情。芭蕾更新时间与薄连接状态收进全局顶部栏标题旁，不在内容区独占一行；课程计划保留自动抢课目标与逐课业务结果。
- 服务器私有 canonical ledger 是上课事实唯一机器真相：首次全量回填，rolling 每次重扫最近 60 个逻辑日并幂等 upsert；定时仅周日 14:30，页面进入与手动 full 刷新仍校验全量历史。每日、周日晚间、月度定时与抢课结束即时同步均已停用。周简报专用的周期收尾 timer / service 已停用并删除；同步器不再生成 weeklyBrief 字段，旧缓存中残留字段不再使用。同步失败保留上次成功账本与聚合，只更新独立 `sync-state.json`；预约、课程卡与课表分别保存脱敏快照。
- 月、年和全局的节数 / 分钟以及课程分类在同步时预聚合；前端不重复遍历全历史。人类可读文档若需要，只从账本单向生成，不成为第二份可编辑事实源。
- 固定 25 分钟的旧会话阶段已于 2026-07-26 23:28 返回登录失效并停止，最后认证为 23:03、已确认有效 3 小时 56 分 06 秒。Owner 于 2026-07-27 重新打开闻道并退出微信后，本机提取到不同的新会话；v6 自 00:26:55 起按每 20 分钟独立计时，2026-07-28 20:23 安全交接到同凭据代次的 v7 无限期阶段。v7 不设计划结束时间，但身份失效或连续 3 次未知 / 网络异常仍会停止；旧三阶段与当前凭据代次不能合并寿命，也不能据此证明精确空闲寿命或滑动续期。unit、原始日志、凭据挂载和停止方式只在 `SERVER_RUNBOOK.md` 维护。
- Cloud 页展示 `ballet-session.*` 的脱敏实验卡：持续时间只计算到最后一个 `authenticated` 样本，页面每 5 分钟读取静态状态，服务器本地发布器不访问闻道。文案使用“自动检查”，不能将正常样本解释成已证明 Session 自动续期。
- 状态发布器以专用无登录账号运行；已停止实验的日志 inode 使用 root-owned 只读硬链接或快照保存，当前 v7 活动日志由独立 root oneshot 每 5 分钟原子复制为只读脱敏快照，再由非 root 发布器生成页面状态。两项本地任务都不访问闻道，`/var/lib/private` 继续保持 `0700`。
- `dash/data/ballet.*` 只能保存脱敏前端读模型与预聚合统计；同步状态同时保存最近尝试、最近成功、数据变更时间、逻辑日期、抓取窗口、连续失败和安全错误码。课程卡支持同页多卡及 `active / expired` 状态，只允许输出名称、有效期、总 / 剩余 / 已用课次和由该卡自身有效期 / 使用量推导的计划与实际节奏；已失效卡缺少闻道总次数时保留 `null` 并继续展示，不推算已用课次，计划预测只作用于字段完整的使用中卡。不同卡不能共享消耗样本，开卡未满 28 天时实际节奏字段保持空值。`PHPSESSID`、Cookie、OAuth code、openid、unionid、memberId、手机号、会员卡号、源记录 ID、原始响应正文和真实执行参数必须只留在服务器隔离运行态，不能进入前端、仓库、日志或聊天。
- 生产凭据已于 2026-07-27 使用新会话重新密封为 host-bound systemd 加密凭据，通过 `LoadCredentialEncrypted` 注入。enable gate 已保留；rolling timer 为每天 `09:00 / 12:00 / 15:00 / 18:00 / 22:00` + 周日 14:30 / 20:00，月度 full 保持每月 1 日 00:47。2026-08-01 10:40 部署新日程时，systemd 因 `Persistent=true` 自动补跑一次已错过的 09:00 rolling，只读同步成功且未执行预约类动作；后续下一次为 12:00。身份失效时采集器保留旧缓存、记录脱敏错误并停止重试，直到检测到非敏感凭据版本变化。
- 2026-07-28 已部署 `maxnow-ballet-live` Skill 与实时查询 CLI：以后 Owner 在对话中询问芭蕾课程数据时，必须 SSH 到 MaxNow 服务器并用当前 PHPSESSID 查询闻道，不再读取前端缓存。服务器 OpenClaw Skill 入口已指向仓库版本；查询只允许既有 GET allowlist 与固定上课历史分页 POST，输出无源记录 ID、会员标识、响应正文或凭据痕迹，实时失败即明确失败。Owner 泛问“有什么课程 / 有什么可以约的课”时默认展示全部课型，只有明确要求“只看 / 仅看 / 只想看”某类课程时才筛选；直约课按日期分组并固定展示开始–结束时间、课程名、老师、教室和余位。最终当天课表验收返回 7 节课，且 Dashboard 缓存、私有账本和临时凭据目录均未留下改动。
- 2026-07-28 芭蕾 Later 包含 Apple 日历订阅和分享图：前者提供私有、可撤销的 ICS / `webcal://` 链接，Owner 首次在 Apple 设备确认订阅后自动同步正式预约与候补；后者从现有脱敏 read model 选择下一节、本周训练和阶段统计等关键信息，在浏览器本地生成可预览、可下载的图片，不上传服务器，具体比例、模板和默认字段在实现前确认。受控多课预约与自动抢课均已落地，见 Done。
- 2026-07-28 已完成对话式显式预约：单课和多课先统一实时预检，再按输入顺序逐节提交，每节最多一次 `do_addbook` 并即时读取预约记录验证。首次真实单课执行与独立复核均成功。
- 2026-08-09 Owner 用课表箭头明确将 Fast Path 收敛为两节周日大教室课程：17:30–19:00 芭蕾 L1、19:00–20:00 肌肉素质，均不限老师；此前七项目标全部退出配置。生产 fast path 仍于周日 14:19:35 启动、14:20:00 提交，同日课表共享读取，真实 mutation 严格串行，结束后统一实时核验。匹配与 occurrence 幂等键只使用日期、课型 / 等级、起止时间和教室；老师临时变化不会阻止预约或候补。可预约则预约、可排队则候补；身份失效、配置错误或页面结构变化仍全局停止，不取消、转课或支付。
- 2026-08-08 已修复普通预约与 Fast Path 的课程 / 按钮顺序耦合：旧实现复用展示层已排序的课程记录，再与源 HTML 顺序的按钮数组按位置配对；同时间课程的源顺序与展示排序不同时可能提交另一课程按钮。新实现由预约专用解析器在每个 `.classtable` 块内一次解析并绑定课程事实和按钮，Fast Path 复用同一绑定入口，展示排序不再进入预约链；小教室 L1.5 与大教室 L1 的双向顺序回归测试覆盖本次事故。
- 当前训练趋势图区仅在本月 / 今年显示：节数在左、时间在右，窄屏单列；全部改为累计卡中的月均与周均。
- 2026-10-08 训练记录移除上课历史预览与完整记录弹窗，保留底层课程记录作为统计来源；顶部总量和课型 / 级别 / 老师分布各自先显示时间、下方显示节数，指标切换按钮移除。
- 2026-10-11 训练记录“全部”移除每周双热力图，改为累计卡内的月均与周均指标，保留本月与今年图表。数据保护与部署记录见 SERVER_RUNBOOK.md。
- 2026-08-02 课表当前时间标签从横跨课程区的时间线子元素拆为独立网格项：数字固定在第 1 列时间轴，细线只跨第 2 列至末列，消除 17:30 等课程被当前时间文字盖住的问题。
- 2026-08-16 Owner 将旧“代抢 / 逐课结果”双区收敛进三周周安排与总体结果：待抢规则只在下周课表出现，执行后由真实状态替换；上次抢课不再展开具体课程，只显示成功、候补、未抢到总体数量。
- 2026-09-20 Owner 停用训练周简报，只保留粉色手作 `week N` 封面。顶部入口仍位于“已同步”右侧，按 `2026-07-27` 至 `2026-08-02 = week 2` 的北京时间周一边界计算；弹窗直接展示单张封面，可复制或下载，空闲时间预生成并只在浏览器缓存。`template.json` 只管理封面 WebP 底图与手绘数字；简报切换、定时生成、专用底图 / 字体及周期收尾任务均已删除。
- 2026-08-01 Owner 已把“动态调整自动抢课方式”加入正式待办：目标是让稳定执行引擎与可变课程配置分离，Owner 可在 MaxNow 中增删目标、调整优先级、逐课设置候补、配置单周覆盖或暂停，而不再每次请 Codex 修改脚本。推荐由服务器版本化运行配置作为唯一可编辑来源，前端通过独立低权限的最小配置接口读写；接口不能访问闻道凭据、网络或预约执行能力。周日任务在 14:19:35 前冻结配置快照，配置管理不能进入 14:20 关键路径；详细任务与验收边界以 `ROADMAP.md` Next 为准，当前功能尚未实现。

## 上下文更新规则

- 不要直接在 `main` 上修改代码或文档；先从最新 `main` 拉短期工作分支。
- 新功能分支使用 `feature/<short-demand-name>`，修复分支使用 `bugfix/<short-bug-name>`，除非 Owner 指定别的名字。
- 工作完成并检查后，再合回 `main`；如果改动有风险，先询问 Owner。
- 确定的产品行为写进 `SPEC.md`。
- 当前待做、下一步、卡点和阶段路线写进 `ROADMAP.md`。
- 未确定的产品想法写进 `IDEAS.md`。
- 重要变更写进 `UPDATE_LOG.md`。
- 会影响代理接力、文件职责、自动化边界或下一步路线的上下文写进 `CONTEXT.md`。
- 每天变化的数据写进 `dash/data/*.json`；MaxNow 功能待办、产品路线和“下一步要实现什么”不要写进数据文件。
- 本地一致性校验逻辑写进 `scripts/check.py`，数据更新入口写进 `scripts/update_data.py`。
- 自动化执行边界写进 `AGENTS.md` 和对应 OpenClaw skill。
- 服务器 SSH、nginx、域名部署和排障步骤写进 `SERVER_RUNBOOK.md`。
- 给 Owner 看的内容用中文；给代理执行的规则可以用英文。

## 当前缺口

- 2026-07-25 已完成 OpenClaw 与服务器入口加固：腾讯云仅公开 80/443，SSH 仅允许 Owner 当前公网 IPv4 `/32`；Gateway 只监听 loopback，关闭不安全认证和设备认证绕过，增加认证限速，关闭浏览器私网 SSRF 放行，并将非内置插件收敛到 `memory-tencentdb` / `openclaw-weixin` allowlist。配置与会话文件为 `0600`、目录为 `0700`，Gateway 使用 `UMask=0077`；腾讯文档脚本已从 shell 字符串拼接改为参数数组执行。Dash 未登录数据请求仍为 `401`，噗噗和微信通道复验正常。后续如需 Control UI，只通过 Owner 白名单网络上的 SSH 隧道访问，不恢复公网 12123/16980/3000。
- 2026-07-26 已完成并部署“芭蕾学习模块 + 受控约课”的只读层；2026-07-27 进一步补齐完整“所有预约”、候补序号、真实取消截止、独立课程卡、本周训练摘要和到期前用完节奏判断，并把分散数字卡、分类与趋势合并为“本月 / 今年 / 全部 × 节数 / 时间”的整体统计面板。机器事实使用首次全量 / 60 日滚动 upsert / 每月全量校验的本地账本；Owner 明确补录且闻道不存在的实际上课记录使用 `manual` 稳定键，参与统计且不受闻道 full-sync tombstone。目标入口是微信公众号内 H5 而非小程序，通过微信 `snsapi_base` OAuth 建立 `PHPSESSID` 网站会话。
- 2026-07-26 19:07 开始第一阶段服务器持续活动实验；19:41 从 10 分钟安全交接到 20 分钟，23:03 再按 Owner 要求交接到 25 分钟。v5 首条即时验证为 HTTP 200 / authenticated 后才停止 v4；23:28 首个标准 25 分钟样本返回 HTTP 307 / expired，探针写入 `stopped_identity_expired` 并以退出码 2 停止，服务凭据目录已消失。三阶段样本为 4 / 11 / 2，共 17 个；最后成功认证仍是 23:03，已确认有效 14,166 秒，未观察到 Session 变化、`Set-Cookie` 或网络重试。原计划截止 2026-08-25 19:07:15 已被提前终止；不同阶段 HMAC 只能各自纵向比较。2026-07-26 21:23 密封的生产加密副本属于同一代、现已失效的凭据，值未输出或下载，生产 timer / enable gate 仍关闭。
- 2026-07-27 00:26:55 启动独立 v6 新会话实验，固定每 20 分钟；首条只读课程列表样本于 00:26:56 返回 HTTP 200 / authenticated、`attempts=1`、无 `Set-Cookie`、无会话变化。2026-07-28 20:23:14 在同一凭据代次内安全交接到 v7：新单元先以 `duration_seconds=null` 启动并于 20:23:17 完成首轮 HTTP 200 / authenticated 验证，状态发布确认 `scheduledEndAt=null` 后才停止 v6。v7 不设时间截止，但仍是 transient unit，服务器重启后不会自动恢复。凭据仅以 root `0600` 的 host-bound 加密文件保存在服务器，没有输出 Cookie 明文。2026-07-27 12:01 的首次真实同步额外访问过预约 / 上课记录 GET，因此此实验只能表述为“持续只读活动寿命”，不能继续声称请求来源只有固定课程列表探针。
- 2026-07-27 14:23 已在不访问闻道、不读取凭据的前提下向服务器私有 ledger 补入 Owner 确认的 2026-07-25 11:30–12:30 李俊软开课；2026-07-30 20:21 补入 2026-07-30 18:45–19:45 李俊大教室软开课；2026-09-13 10:28 补入当天 10:00–11:30 李俊大教室“芭蕾L1-入门”。第二次补录曾因 root 原子替换把 `attendance-ledger.json` 留成 `root:root 0600`，导致 2026-08-01 00:00 rolling 任务无法以 `ubuntu` 读取并报 `parse_error`。00:39 已恢复 `ubuntu:www-data 0600` 并以服务用户校验，00:40 rolling 只读同步成功；代码与运维规则现要求 root 原子写继承原属主、手工维护后固定用 `ubuntu` 复验，预检失败也要保留旧数据并在顶部明确显示“同步失败”。三条手工记录继续使用 `manual` 稳定键并在 full sync 中保留。
- 这些实验和生产同步都没有提交预约 / 候补 / 取消 / 转课，也不能证明精确静默闲置寿命。Owner 于 2026-10-11 将业务同步定时收敛为仅周日 14:30；其他业务定时已停用，页面进入和手动刷新保留；周日 rolling 已与 14:20 自动抢课错开。`PHPSESSID` 必须按约课网站密码处理，不得进入 Git、前端、日志、备份、聊天、环境变量或命令参数；删除本地凭据不等于吊销闻道服务端会话。
- 2026-07-15 已补齐 JSON 读取失败与新鲜度闭环：前端区分已同步、暂无记录、请求失败、数据过期和尚未同步，并按来源保留浏览器最后成功响应；Home 数据健康覆盖 Wiki、Token、天气、市场、Last-30、版本、Roadmap、豆奶、同行记和生活。服务器状态会把 Dashboard runtime、AI Last-30、Token sources、Token ledger 连续失败 3 次升级为异常。`.js` wrapper 保留生成一致性用途，不再作为运行时失败的主要兜底。
- 2026-07-10 整体体检推动 MaxNow 从“继续增加功能”转向“可信状态工作站”。`dash.maxnow.cn` 和 `/data/` 已由自定义登录页、nginx `auth_request` 和服务器本机 Cookie 认证服务保护，Blog 保持公开；后续重点转为自动测试、无障碍状态和外部依赖安全。Home 项目状态可信度已通过独立 `project-status.*`、ROADMAP 指纹校验和过期提示完成修复；可执行条目以 `ROADMAP.md` 为准。
- Home 页面已将旧外部输入重构为单一中文 AI 前沿模块：三栏数据分别为最新发布、本周前沿和近 30 天关键进展，栏头只显示蓝色时间范围“最近 3 天 / 本周 / 近 30 天”，不再重复黑色栏目名和栏目简介；新闻卡片只展示中文事实标题、具体变化、来源和日期，英文原题仅保存在数据里追溯，页面不再出现 `confidence`、候选数量、关键词自动归类或“关注它”等套话。
- Home 右侧已接入豆奶签到只读摘要卡片，点击可进入豆奶详情 tab；详情页展示近 30 天实际使用流量、日均可用、签到流量和签到时长折线图。数据来自 `dash/data/dounai_checkin.json`；签到由 Owner 手动完成，服务器 00:05 只读日结负责回读手动签到变更、刷新账号余量并统计真实流量。
- 2026-07-05 已接入豆奶真实流量使用抓取和 00:05 日结：登录后 `/user/trafficlog` 页面直接展示最近 7 天使用量；`--traffic-only --exclude-today` 模式会把当天从 direct daily 和 `traffic_usage_history` 中剔除，避免 00:05 的当天碎片污染近 30 天实际使用口径。`?ajax=1` 返回近 12 小时节点分布，不等同于 30 天总量。
- 2026-07-06 已修复豆奶 Playwright 运行时缺失：补齐 `/root/.cache/ms-playwright/chromium_headless_shell-1208` 后，手动跑 `/root/.openclaw/daily_checkin.sh` 补入当天签到，今日数据为 768 MB、1 豆丁、延长 2.96 小时；随后运行 `gen_checkin_data.py --traffic-only --exclude-today`，线上 `account` 和 `traffic_usage` 不再带 `stale` / `last_error`。
- 2026-07-05 已处理服务器资源占用：`lighthouse-chromium.service` 因和现有 OpenClaw Chromium 会话争用同一个 profile 而失败重启，现已停用并禁用；systemd journal 已限制到约 300M，低风险缓存已清理。后续不要直接删除 `/root/.cache/ms-playwright/chromium-1208` 或当前 Playwright 需要的 `chromium_headless_shell-*`，除非安排 OpenClaw 浏览器维护窗口并做 launch smoke test。
- 2026-06-19 已修复豆奶签到数据路径分叉：当天签到成功写入 `/root/MaxNow`，但线上部署目录仍停在 2026-06-18；现在 root 数据生成脚本会双写旧工作区和 `/var/www/maxnow-dashboard`。
- wiki-todos 服务器自动同步已落地：`ubuntu` 用户 crontab 每 10 分钟运行一次 `MAXNOW-DASHBOARD-SYNC`，通过 `python3 scripts/update_data.py runtime` 刷新 `dash/data/wiki-todos.*`、系统状态缓存并执行 `scripts/check.py`。
- Last-30 AI 外部信号服务器自动同步已落地：`ubuntu` 用户 crontab 每天 00:00 运行一次 `MAXNOW-AI-LAST30-SYNC`，通过 `python3 scripts/update_data.py ai-last30` 刷新 `dash/data/ai-news.*` 和 `dash/data/last-30.*`。
- 系统状态采集已接入 Home：页面展示 nginx、HTTPS、证书、部署 commit、最近 pull、cron、wiki-todos 同步、失败日志、资源和云服务器状态。
- Token 用量账本已建立并接入 Token 页面：`scripts/sync_openclaw_usage.py` 可在服务器读取 `/root/.openclaw` 轨迹并生成 `dash/data/openclaw-usage.*`；`scripts/sync_codex_usage.py` 读取本机 `.codex/sessions` 的 `token_count` 事件，分别生成 Windows 兼容 `dash/data/codex-usage.*`及 macOS `dash/data/codex-macos-usage.*`；`scripts/sync_token_usage.py` 合并为 `dash/data/token-usage.*`。本机 Codex 用量已补 Windows Task Scheduler 和 macOS launchd 上报入口。服务器 Codex 已停止采集，历史账本继续纳入总账。Token 页支持 1d / 7d / 30d / all、总量 / 输入 / 输出 / 缓存读 / 缓存命中率 / 费用、按范围更新的来源费用面板、模型占比、会话消耗和最近 30 天折线图。Home 原“当前主线”位置展示近 90 天 Token 活动热力格。OpenClaw 费用为 OpenRouter 等价估算，Codex 费用为 OpenAI API 等价估算。
- Dash 当前左侧导航顺序为首页、Token、舞蹈、云服务。云服务页只读列出服务器自动化、数据同步、站点托管和日志边界，不从前端触发服务器操作；页面不再保留顶部重复摘要卡，Host 与站点域名归入“系统与托管”模块，后续任务卡自然排列，不再插入独立“定时任务”分组标题。系统与托管模块不展示部署根目录、nginx 配置路径、采集器说明等低频实现细节。
- “同行记”和“生活”两个一级入口按 Owner 要求暂时下线，旧 hash 回首页。页面 DOM、渲染代码、数据契约和 personal-wiki 同步脚本保留，后续恢复入口时可复用；常规导航及自动刷新不再访问这两页独立数据。
- 同行记保留的页面用 Leaflet + OpenStreetMap 真实地图和轻量统计承载两人的共同足迹，地点和旅行记录暂时只进入 marker / popup 数据，不单独铺列表；内置 SVG 地图只作为 fallback。生活页保留“吃啥”随机选择器：默认全选、数量默认 1，可临时取消候选并从勾选项中随机选取一个或多个结果；候选从 personal-wiki `wiki/life/food-picker.md` 同步。
- 豆奶、Token、芭蕾、云服务、生活和同行记统一使用 `secondary-view` 视觉协议：轻色渐变白底、统一圆角 / 阴影 / hover 与状态 pill；芭蕾顶部栏已有页面名称，因此内容区不再重复标题卡，只保留低权重数据时间与连接状态。芭蕾顶部在 `1501px` 以上让训练概览约占三分之一、课程卡略宽、右侧等级区略窄，等级区纵向放置成长等级与课程等级两张独立面板；`1101px–1500px` 前两张各占一半，两个等级面板在下一行上下排列，`1100px` 以下全部单列。课程计划继承同一 `panel` 家族：宽桌面左侧预约占三分之一，右侧顶部助手 / 结果等分、下方周安排占满；`1320px` 以下预约优先整行、助手 / 结果并排、周安排随后，`860px` 以下全部单列。周安排七列在窄屏仅自身横向滚动，整页不得溢出。训练记录固定为最后一个模块；自动抢课完整运行态与 Session 详情继续归 Cloud。2026-07-11 起所有 Dash tab 卡片统一取消顶部彩色横条，语义色只保留在文字、数值、图标、状态点、pill 和轻背景中。
- 2026-07-27 起 Dash 主页面与登录入口共用全局微调基线：系统可变字体回退、等宽数字、轻量分层阴影、统一键盘 focus ring / 按压反馈、可识别空状态和 reduced-motion 兜底。生活页结果台收紧为桌面 `300px` / 窄屏 `240px`；后续新模块优先继承 `STYLE_CONTEXT.md` 的全局规则，不在局部另起相近视觉协议。
- Home 项目主线和待推进事项由 `python scripts/update_data.py project-status` 从 `ROADMAP.md` 显式刷新到 `dash/data/project-status.*`；ROADMAP Now / Next / Done 变化后校验会要求同步刷新。定时任务只运行 `runtime`，不覆盖项目状态或 `dashboard.today` 的 Owner 人工判断。
- Home 顶部 Today Status 卡已改为自动推导主状态：今日 Todo 优先，其次参考自动化异常、当前时段、ROADMAP 待推进 / 主线和 Token 活跃生成执行、巡检、复盘、推进、探索等模式。宽桌面使用左文案 / 正中央圆环 / 右信号三列，圆环中心与状态卡内容区中心重合，当前时间用独立 pill 显示在环下方；`自动生成` 新鲜度 pill 位于左侧 eyebrow 旁。右侧四条信号等高排列，彩色节点进入第一行网格并与标签、主值对齐。状态条四张小卡固定为今日执行、数据同步、Token 7 天、系统自动化，不再保留重复的“当前主线 / 待推进”数字卡。`dashboard.json.today` 只作为当天人工 override；旧日期判断会被忽略，不再显示“待刷新 N 天”。
- Home 右侧原“时间点”静态模块已替换为“今日 Todo”：从 `dash/data/wiki-todos.json` 里只筛选 `due_at` 等于浏览器当天日期的未完成待办；过期未完成和无日期待办仍留在近期待办卡，不进入今日 Todo。
- Home 时间卡片已支持 `dashboard.json.specialDates`：固定月日用于每年重复的生日 / 纪念日，`repeat: "monthly"` 用于每月重复日期，一次性事项使用完整公历日期。第一行显示当天内置节日和个人特殊日期，第二行独立显示严格晚于当天的最近一项；候选会统一比较母亲节、父亲节、农历节日、生日、纪念日和续费日。MaxNow 已录入 personal-wiki 中的 77 / Max 生日和三项关系纪念日，并记录每月 25 日为 Codex 续费日。
- Home 顶部已新增北京市海淀区天气卡：地点、天气、当前温度、今日高低温和图标来自 `dashboard.json.weather`，并由 `runtime` 定时刷新。
- Home 主内容区顶部已拆成左侧 Token 热力格 + Personal Wiki 近期待办竖向栈、右侧市场涨幅卡：左侧上方展示近 90 天 Token 活动，左侧下方展示 personal-wiki 近期待办，右侧展示纳指100、标普500、上证指数、深证成指和创业板指；行情数据来自 `dash/data/market-indices.json` 并由 `runtime` 每 10 分钟刷新。
- Home 左侧导航栏已收窄到更紧凑的桌面宽度，当前保留四个一级入口，不做折叠侧栏；芭蕾上线时需验证短屏侧栏滚动，以及 `720px` / `768px` 高度和 `860px` / `390px` 宽度下的导航与图表几何。
- 前端静态站已部署到 `dash.maxnow.cn`；仓库位于 `/var/www/maxnow-dashboard`，nginx 应指向 `/var/www/maxnow-dashboard/dash`。
- Dash 访问保护由 `dash/login.html`、`scripts/maxnow_auth_service.py`、nginx `auth_request` 和 7 天 HttpOnly 会话 Cookie 共同负责，覆盖页面、静态资源和 `/data/`；认证服务只监听 `127.0.0.1:8765`，复用现有 htpasswd 哈希，不读取 Dashboard 数据。真实凭据和会话密钥不进入仓库，Blog 不继承 Dash 认证策略。
- `maxnow.cn` 权威 DNS 继续由 DNSPod 托管，nameserver 为 `achernar.dnspod.net` / `cylinder.dnspod.net`；Cloudflare Access 评估已停止，不属于当前访问链路。
- 服务器 GitHub CLI 已授权，可以读取 private personal-wiki；同步命令已固化为 crontab，失败日志会进入 Home 系统状态。
- 个人博客已确定推荐走 `blog.maxnow.cn`，但还缺发布 manifest / front matter 策略、构建脚本、nginx 子域名配置和第一批公开文章清单。
- 同行记已经有页面、数据契约和 personal-wiki 同步脚本；后续重点是继续在 personal-wiki 补真实地点、日期、备注和照片入口。
- 生活页已经有第一个功能区“吃啥”；后续若增加其他生活工具，应继续保持轻量、只读数据源和本地临时交互，不让 Home 变重。
- MaxNow 功能待办以 `ROADMAP.md` 为准，不应混入 dashboard / last-30 运行数据。
- 当前可执行任务以 `ROADMAP.md` 为准。

## 建议下一步

1. 继续完成 Blog 发布 manifest、front matter 策略、第一批公开文章清单和静态构建链路。
2. 实现芭蕾自动抢课动态配置：服务器单一配置源、最小低权限接口、MaxNow 编辑面板、配置冻结与失败回退；保持 14:20 抢课关键路径不依赖配置接口。
3. 补前端 smoke test、JavaScript 语法检查、移动端几何回归和无障碍状态，再扩展新的一级页面。
4. 闻道 v8 会话生命周期实验按每 20 分钟运行；持续观察身份失效、Session 轮换与 `Set-Cookie`。生产业务定时仅周日 14:30 rolling，月度 full timer 已停用，页面进入与手动刷新保留；后续观察课表发布和身份阻断，再决定是否推进 personal-wiki 学习记录同步。

- 手动待上课保存在私有 attendance ledger 的 manual 稳定键下，状态为 planned；公开新增脱敏 manualPlans，仅展示本地待上课计划，不进入训练累计、预约状态或成长。完整同步保留计划，但不自动确认；课后由 Owner 明确确认后复用稳定键转为已上课。

### 2026-10-11 芭蕾刷新只读并行与计时

同步器按阶段执行：历史分页 → 最多 3 路历史详情 → 预约分页及最多 3 路预约详情 → 课程卡 → 最多 3 路每日课表 → 本地校验发布。分页仍按顺序，共享缓存保持完整绑定；课表结果按日期顺序合并，不在工作线程修改课表缓存。真实预约类 mutation 不受影响，仍严格串行。网络计数和 Session 内存轮换加锁，检测身份失效后阻止尚未开始及重试请求（已经发送的最多 3 路读取可结束），保留既有凭据版本阻断与最后成功数据。安全结果日志只追加各阶段秒数、总秒数和请求次数，不记录 URL、源 ID、响应或凭据。通过既有 full service 做真实基准，读取范围不缩减。

2026-10-11 并行完整同步第一次实测：39 请求、28.716 秒；最大阶段为预约 12.183 秒。broker 需保留观察到任务已启动的事实，不能因 systemd 终态 GC 将 ExecMainStartTimestampMonotonic 归零而恢复未启动状态。发布 broker 修复后重启 maxnow-ballet-refresh.service（不触发同步），再通过固定入口验收一次真实完整刷新。

### 2026-10-11 芭蕾刷新 HTTPS 复用与阶段重叠

仅固定闻道 HTTPS 站点的只读同步使用最多 3 条连接的池；各阶段共用全局容量，分页继续顺序。完整消费响应且服务端允许 keep-alive 才复用，服务端关闭、读取失败或超大响应就关闭该连接，既有有限读取重试处理重连，不跟随重定向。课表在同步开始时后台读取，完成预约校验后按完整语义键合并本人预约 / 候补；最终等待全部读取结束并整体校验后发布，失败保留最后成功数据。身份失效阻止尚未取得连接的请求与后续重试。日志 timetable_wall 与前台阶段重叠，不能直接相加；timetable_join 只计最终等待。broker 和前端均每 1 秒检查任务结束。

### 2026-10-11 芭蕾刷新增量与短缓存

页面进入 / 手动刷新固定 full-sync.service 名称保持不变，执行 --mode smart：历史列表及分页仍实时完整读取，已存在且索引事实未变的详情复用私有账本；新增、日期 / 课程 / 状态 / 索引指纹变化仍重读详情。老账本没有索引指纹时，最近一次 full 仍在七天内且记录日期 / 课程 / 出勤状态一致才可复用。隐藏于详情的老师或时间更正可能延迟至全量校验。lastFullSyncAt 缺失、异常或超过七天时，本次 smart 自动升级 full。

周日 14:30 唯一业务 timer 继续调用 sync.service，但改为 --mode full、300 秒超时：完整历史校验并强制实时课表，不新增其他 timer。普通 smart 课表只在原始采集时间五分钟内且日期范围一致时复用，复用不推进课表 dataAsOf；每次先从私有 rawDays 恢复源状态，再合并实时预约 / 候补，取消导致源本人状态过时就重读课表。rawDays 与索引指纹仅存私有快照 / 账本，公开 read model 不包含。预约、候补、课程卡始终实时读取；共享锁、身份阻断、三连接复用及失败保留缓存不变。

- 2026-10-12：训练概览改为三行三列（本周 / 累计 / 均值）。概览均值用 getBalletCompletedTrainingRecords 的同一分子和最早训练日，截止成功快照，独立于下方训练记录范围筛选；手机仍保留三项横排。

- 2026-10-12：训练概览现为四列四行（本周 / 本月 / 累计 / 均值）；前三行各含最喜欢的老师，本月按成功快照月份。均值按每周次数、每月次数、每周时间、每月时间排列。

- 2026-10-12：Owner 删除概览累计排；当前为四列三排（本周 / 本月 / 均值），全部完成课程的汇总仅用于计算均值，下方训练记录保留累计展示。

- 2026-10-18：训练概览第二排由本月改为累计，四项复用全部已完成课程的 totalSummary；本周与均值行保持原统计口径，累计不受训练记录范围筛选影响。
