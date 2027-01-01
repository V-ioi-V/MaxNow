# MaxNow 服务器操作说明

## 2027-01-01 李俊芭蕾上课中状态

版本 1.0.12.84，app.js?v=338、styles.css?v=348。仅发布静态页面和项目元数据。部署前备份运行数据，核对闻道课程数据对、预约摘要和校宝软链保持不变。用脱敏快照在浏览器模拟开课、下课和下课后同步，检查总览、机构课卡和统计。无需启动同步或预约服务。

## 2026-12-31 怡睿韵周三改约佳佳老师

版本 1.0.12.83。周三 19:10–20:10 只约教室1佳佳老师的软开课7。定时器、周末目标和预约单元的只读客户端保持原样。2027 年 1 月 6 日已有软开课5，保留该次排课和原提交记录。首次按新规则执行为 1 月 6 日 19:10，目标为 1 月 13 日。

- 预约单元空闲时，备份固定脚本、私有状态与公开摘要，按受信提交原子替换 `/usr/local/lib/maxnow-yiruiyun-booking/book_yiruiyun.py`（root 所有、0644）。无需重启定时器。
- 仅用 `sudo systemctl start maxnow-yiruiyun-booking@check.service` 重新核对三节课并发布规则。1 月 6 日同一时段已有原课，新目标应显示 conflict。核对 last、累计数、观察记录与防重记录不变。禁止启动 book 验收。若脚本需回退，恢复备份脚本并重新执行 check，保留当前防重记录。

## 2026-12-30 怡睿韵小班预计扣课

版本 1.0.12.82，app.js?v=337。沿用舞蹈消费统计的静态发布步骤。计价只使用现有教室、报名人数、时长和实扣数据。无需启动同步、修改预约脚本或调整定时器。

## 2026-12-29 舞蹈平均月消费

版本 1.0.12.81，app.js?v=336、styles.css?v=347。沿用舞蹈消费统计的静态发布步骤，保留两家运行数据。用已同步的首课日期和北京时间当天核对月数，无需触发课程同步。

## 2026-12-29 舞蹈消费卡排版

版本 1.0.12.80，app.js?v=335、styles.css?v=346。静态发布与运行数据保护沿用下方消费统计步骤。核对下周预计消费常显、环比差额提示和两处净节省一致。

## 2026-12-29 舞蹈消费统计

版本 1.0.12.79，app.js?v=334、styles.css?v=345。仅更新静态页面和项目元数据。备份并核对闻道数据对、校宝软链与预约摘要。用现有脱敏记录核对转出差价、捡漏净节省及累计曲线终点。无需触发同步或预约任务。

## 2026-12-27 怡睿韵课表难度星级

版本 1.0.12.78，app.js?v=333、styles.css?v=344。保留生产数据和校宝软链，备份固定脚本及脱敏课表。在业务同步单元空闲时，按 12 月 21 日的步骤校验并原子替换 /usr/local/lib/maxnow-schoolpal-probe/probe.py。预约单元的独立副本、小时检查和刷新代理无需变动。

通过原校宝代理做一次只读刷新，等待课时与教学内容后台更新结束。核对 schedule 和 timetable 的可选 difficultyStars、人数与预约摘要。原 topicCheckedAt 仅供旧快照兼容，新版使用 lessonCheckedAt 同时缓存曲目和难度，仍为一小时。已退出列表的历史课只保留已有数据。回退时恢复旧固定脚本和静态资源，保留业务数据。

## 2026-12-27 舞蹈下周预计消费

版本 1.0.12.77，app.js?v=332、styles.css?v=343。静态更新沿用现有两家课程数据。保留生产快照和软链，用合成数据验证跨周、下周未同步、零课及取消后的预估金额。无需触发预约或刷新任务。

## 2026-12-27 舞蹈本周耗费

版本 1.0.12.76，app.js?v=331、styles.css?v=342。保留生产数据和软链。现有同步单元调用仓库 scripts/sync_ballet.py，从已读取的约课明细中提取特别年卡布尔标记，无新增请求或定时器。旧快照继续可读，后续正常同步逐节更新。用合成样例核对特别年卡、普通卡和校宝实扣，禁止用真实预约、取消、激活做验收。

## 2026-12-27 舞蹈总览课卡配色

版本 1.0.12.75，app.js?v=330、styles.css?v=341。静态发布时保留运行数据、闻道快照和校宝软链。使用同一组模拟课核对两种总览模式与各机构周安排、场馆课表的课型色、状态深浅和徽标。无需启动课程同步或预约任务。

## 2026-12-26 怡睿韵取消晚间补查

版本 1.0.12.74。预约定时器与脚本的 book 入口仅允许北京时间周三 19:10、周六 12:00、周日 12:30，目标为七天后的同一节课。12 月 26 日一次性放课观察已结束，保留 samples 和防重复提交记录。

- 在预约单元空闲、远离三个触发时刻时，备份原定时器和固定脚本，核对受信提交。分别以 root 所有、0644 原子替换 `/usr/local/lib/maxnow-yiruiyun-booking/book_yiruiyun.py` 与 `/etc/systemd/system/maxnow-yiruiyun-booking.timer`。不替换预约单元的只读客户端。
- 执行 `sudo systemd-analyze verify maxnow-yiruiyun-booking.timer maxnow-yiruiyun-booking@book.service`、`sudo systemctl daemon-reload`，仅重启 `maxnow-yiruiyun-booking.timer`。检查 TimersCalendar 只有三行且下一次时间正确，核对预约状态和课表未变。禁止启动 book 实例验收。异常时先停预约定时器，恢复备份并重载配置，确认已排除晚间时段后再启用。

## 2026-12-26 怡睿韵软开分类与训练记录课名

版本 1.0.12.73，app.js?v=329、styles.css?v=340。仅发布静态资源和项目元数据，保留运行数据与软链。复用已同步的 lessonTopic 验收，预约、观察和同步脚本保持不变。

## 2026-12-26 怡睿韵连堂课出勤

版本 1.0.12.72，app.js?v=328、styles.css?v=339。备份运行数据、两个怡睿韵软链及旧固定脚本。按 12 月 21 日的步骤在校宝业务单元空闲时原子替换 `/usr/local/lib/maxnow-schoolpal-probe/probe.py`，校验与受信提交一致。无需更新预约单元的独立副本，无需重启观察或代理。用原校宝刷新代理执行一次只读同步，等 accountStatus 成功后核对同日同老师两节课的课名、起止时间、出勤和扣课明细。检查预约摘要保持不变。回退时恢复旧固定脚本及对应静态文件，保留业务快照。

## 2026-12-25 舞蹈课程计划、训练记录和总览对齐

1.0.12.70 对齐舞蹈面板，1.0.12.71 收紧总览课卡并展示报名人数和总名额。两个版本仅更新静态展示与项目元数据。保留运行数据和怡睿韵两个软链，核对课表及预约摘要哈希。验收静态文件时无需触发课程刷新，无需替换预约脚本或重启预约、观察定时器。

## 2026-12-25 怡睿韵三节软开自动预约与定点观察

版本 1.0.12.69，app.js?v=325、styles.css?v=336。仅独立执行单元可以提交校宝预约。原小时观察、刷新代理和课程同步的只读限制不变。与它们共用同一份加密登录，额外访问会影响闲置观察。部署无需重启这些单元。

- 对照受信提交，备份运行数据、软链和旧文件。创建同名无登录系统用户和组 maxnow-yiruiyun-booking。将 scripts/book_yiruiyun.py 和 scripts/probe_schoolpal_session.py 以 root 所有、0644 安装到 /usr/local/lib/maxnow-yiruiyun-booking/。第二个文件是复用的只读客户端。将 server/maxnow-yiruiyun-booking@.service、maxnow-yiruiyun-booking.timer、maxnow-yiruiyun-observation.timer 安装到 /etc/systemd/system/，systemd-analyze verify 后 daemon-reload。
- 首次启动 sudo systemctl start maxnow-yiruiyun-booking@check.service。仅核对最近三节，不提交，不计入自动预约。确认状态 health=ok 和目标后，只把 /var/lib/maxnow-yiruiyun-booking/yiruiyun-booking.json 链到 dash/data/yiruiyun-booking.json，在服务器 .git/info/exclude 排除，核对匿名 401。目录 0711，状态 state.json 0600 不映射、不提交。不得删除或回退防重复提交记录。网页只读脱敏状态。
- 启用 sudo systemctl enable --now maxnow-yiruiyun-booking.timer，用 systemctl list-timers --all 'maxnow-yiruiyun-*' 检查下次时间。北京时间每周三 19:10、周六 12:00、周日 12:30 各看七天后同一课。非持久，不补跑。禁止手动触发 book 实例做验收。停用自动预约用 sudo systemctl disable --now maxnow-yiruiyun-booking.timer，已启动的操作需先只读核对实际结果。
- 仅 2026-12-26 20:59 和 21:01 运行 observe 实例，实时检查 2027-01-02 的开放标记、列表数量、开始时间和软开课27，结果保留在 samples。两次都不提交。以实际时间为准，缺失或超时不可补造。若中间有自动预约，区分已排课导致的余位变化。到期不重复。回退时停用两只 timer，保留状态及预约，恢复原页面和旧单元。
- 使用单元专属加密凭据与业务同步状态副本，核对登录代次、机构、固定检查日及学员绑定。改登录时先按下文更新并成功同步，再启动 check 核验。认证失败同代次停止。日期、时段、课名、老师、教室唯一匹配，个人课表无冲突、列表与详情有余位才向学员端固定 BookClass 提交一次。提交前持久化日期，回读同一排课的个人课表和详情。明确拒绝或未知结果均不重试。未知时人工核对。成功后只向本机校宝刷新代理请求更新个人课表。无候补、支付、激活或取消行为。

## 2026-12-25 怡睿韵优先刷新课表与人数

版本 `1.0.12.68`，`app.js?v=324`。保留下节的 notify 配置、原代理、授权和小时检查。备份现有运行数据和固定脚本，确认业务单元空闲，校验并原子替换同一路径的 `probe.py`。无需重启或增加定时任务，回退时恢复旧脚本和前端资源。

- 仅业务同步对原白名单端点通过标准库复用本次 HTTPS 连接，禁止代理和重定向。个人排课、场馆列表及缺失人数按批次最多并发三次查询，同日分页顺序读取。主数据发布后发送 READY=1。
- 后台共用原 45 秒查询预算，先核对课时包、上课记录与历史排课，再更新教学内容。历史记录的 verifiedAt 不随缓存复用延长。普通失败保留余额及出勤原时间，明确认证失败阻断同代次后续访问。网页等待课时和出勤时每两秒读取一次快照，随后按五秒间隔等教学内容，合计最多一分钟。
- 通过原校宝代理触发只读刷新。分别核对主结果和后台结果，确认 accountStatus 从 pending 转为 success，accountAsOf 更新，主时间、课表和人数保持不变。五分钟内再次刷新应复用符合条件的场馆数据，课时和出勤仍会独立更新。

## 2026-12-25 怡睿韵后台更新教学内容

版本 `1.0.12.67`，`app.js?v=323`。在原校宝业务单元上覆盖下方旧的 oneshot 配置。按原步骤备份运行数据和固定脚本，确认校宝业务单元空闲后，校验并原子安装新版 `probe.py`。原隔离、凭据和 polkit 授权不变。将以下内容安装到 `/etc/systemd/system/maxnow-yiruiyun-sync.service.d/20-topics.conf`，root 所有，0644。

```ini
[Service]
Type=notify
NotifyAccess=main
RuntimeMaxSec=55
```

- 运行 `sudo systemd-analyze verify maxnow-yiruiyun-sync.service maxnow-yiruiyun-refresh.service`，再执行 `sudo systemctl daemon-reload` 和 `sudo systemctl restart maxnow-yiruiyun-refresh.service`。小时检查无需重启。回退时在空闲期移除上述覆盖文件、恢复旧脚本和网页，再重新加载并重启刷新代理。
- 激活期间仍有 300 秒同步上限。发布课表、人数及私有状态后发送 READY=1，代理将 active 视为主刷新完成。此后同一进程继续核对教学内容，排课编号只在内存中使用。每批最多 3 节，45 秒后不再开新批次，运行期上限 55 秒，早于下一次可刷新时间。未完成的课次在下次读取场馆列表时优先处理。明确认证失败仍阻断同代登录。
- 验收时通过校宝刷新代理启动一次业务刷新，确认成功后即可读取课表和人数。若有待核对课次，网页每 5 秒只读一次脱敏快照，最多 12 次。核对后台完成前后仅 topicsPending、lessonTopic 和 topicCheckedAt 变化。无新定时任务、公开路径或身份字段。

## 2026-12-25 怡睿韵已排课人数

- 版本 `1.0.12.66`。按 12 月 21 日步骤备份运行数据与固定脚本，原子替换 `probe.py`。沿用原有场馆列表和缓存。仅在列表缺少已排课人数时额外读取对应的 `GetClassScheduleDetail`，核对学员、排课、时间、课程名、老师与教室后提取人数。前端资源不变。
- 在场馆缓存过期后启动一次 `maxnow-yiruiyun-sync.service`，核对已排课的 `booked` 和 `capacity` 以及场馆课表去重。小时观察和刷新代理无需重启。

## 2026-12-24 怡睿韵课表教学内容

- 版本 `1.0.12.64`，`app.js?v=322` 和 `styles.css?v=335`。按 12 月 21 日的步骤备份并原子替换同一个固定脚本，保留原有运行数据。只启动 `maxnow-yiruiyun-sync.service` 验证，小时检查和刷新代理无需重启。
- 仅按需同步在场馆列表缓存未命中时，按每批最多 3 节调用学员端只读 `/sphcapi/Class/GetClassScheduleDetail`。核对学员、排课、时间、课程名、老师与教室后，仅提取脱敏教学内容。已排课复用个人课表字段。课表时间取列表读取完成时刻，详情耗时不延长五分钟缓存。身份或数据校验失败沿用原有阻断与保留快照机制。旧快照无需迁移。

## 2026-12-21 舞蹈机构切换移至顶部

静态版本 `1.0.12.63`，`styles.css?v=334`，`app.js?v=321`。仅调整舞蹈顶部栏，保留课程快照和运行时链接，更新项目元信息。验证页面和样式无需触发课程刷新。

## 2026-12-21 怡睿韵本周已开课记录

版本 `1.0.12.62`，`app.js?v=321`。业务同步继续使用 `/var/lib/maxnow-yiruiyun/yiruiyun.json` 和私有 `sync-state.json`，无新增文件、接口、定时任务或访问权限。下方同日五分钟限制适用于实时余位。上次快照与私有成功时间匹配且登录代次相同，才能保留本周已经开始的场馆课。普通失败保留成功时间供下次合并，禁止复用余位。认证阻断和代次隔离不变。

- 备份旧固定脚本和运行数据，核对受信提交后，将 `scripts/probe_schoolpal_session.py` 以 root 所有、0755 临时安装到 `/usr/local/lib/maxnow-schoolpal-probe/`，校验后在同一目录原子替换 `probe.py`。按需单元下次启动即使用新版，无需重启小时观察或刷新代理。
- 验收用隔离单元 `maxnow-yiruiyun-sync.service` 核验一次只读刷新。检查新时间、日期范围、个人排课去重以及生产软链和访问保护。回退时原子恢复旧固定脚本并回退对应页面资源，保留当前脱敏数据和登录状态。

## 2026-12-20 校宝小时检查常驻与登录自动交接

版本 `1.0.12.57`，`app.js?v=316`，`styles.css?v=331`。当前配置以本节为准。下方按需刷新服务保留，小时检查已替代临时进程。北京时间 11:21 确认交接前后起点、最近成功时间、累计 37 次及已验证时长均不变。未改凭据。原始状态另存私有目录 `pre-managed.json`。旧临时单元和旧路径监听不得与当前服务并行启动。

- 每次成功后等待 3600 秒，不设截止时间。正常重启保留累计数据并等待剩余间隔。上次检查失败的同一代次在启动时拒绝联网，凭据版本递增才归档旧状态并新建观察。只允许有授权的登录交接，先确认新登录对应同一机构与学员，再原子替换原有加密凭据，最后原子更新 `/etc/maxnow-schoolpal/credential-version` 为下一个正整数。禁止用虚增版本重试旧登录。交接后验证新检查和下次按需刷新，禁止导出任何登录值或身份字段。
- 独立按需服务的 `sync-state.json` 保存在 `/var/lib/maxnow-yiruiyun`，0600，严禁映射到站点。只链接同目录的脱敏 `yiruiyun.json`。业务任务明确认证失败时阻断同一代次继续联网，网络故障不标为登录失效。只在同日、同一代次、个人课表一致且上次成功时复用五分钟内场馆数据，按原 `timetableAsOf` 过期。云状态发布服务不接触凭据，新增读取本地状态中的受限结果枚举 `courseSync`，不输出版本或错误正文。
- 安装前核实原有按需服务及加密凭据就绪，将仓库受信版本 `scripts/probe_schoolpal_session.py` 和 `scripts/sync_cloud_status.py` 校验并原子安装到各自原固定路径。首次部署先安装下节业务单元，再部署本节追加配置。已有单位升级需备份并确认切换。下列配置只用于已获授权的部署。

```bash
sudo -n install -d -o root -g root -m 0755 /etc/maxnow-schoolpal /etc/systemd/system/maxnow-yiruiyun-sync.service.d
if ! sudo -n test -e /etc/maxnow-schoolpal/credential-version; then
  printf '1\n' | sudo -n tee /etc/maxnow-schoolpal/credential-version >/dev/null
fi
sudo -n tee /etc/systemd/system/maxnow-schoolpal-session-probe.service >/dev/null <<'UNIT'
[Unit]
Description=MaxNow hourly read-only SchoolPal session observation
After=network-online.target
Wants=network-online.target

[Service]
Type=exec
DynamicUser=yes
StateDirectory=maxnow-schoolpal-probe
StateDirectoryMode=0700
LoadCredentialEncrypted=schoolpal-session:/etc/credstore.encrypted/maxnow-schoolpal-probe.cred
LoadCredential=credential-version:/etc/maxnow-schoolpal/credential-version
ExecStart=/usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py --credential %d/schoolpal-session --managed-version %d/credential-version --state /var/lib/maxnow-schoolpal-probe/status.json --day 2026-12-19
Restart=no
RuntimeMaxSec=infinity
UMask=0077
StandardOutput=null
StandardError=null
NoNewPrivileges=yes
ProtectSystem=strict
PrivateTmp=yes
PrivateDevices=yes
ProtectHome=yes
ProtectKernelTunables=yes
ProtectControlGroups=yes
InaccessiblePaths=/etc/credstore.encrypted /var/www -/etc/maxnow-ballet -/etc/maxnow-auth -/var/lib/maxnow-yiruiyun
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
CapabilityBoundingSet=

[Install]
WantedBy=multi-user.target
UNIT
sudo -n tee /etc/systemd/system/maxnow-schoolpal-session-credential.path >/dev/null <<'UNIT'
[Unit]
Description=Watch the committed SchoolPal credential version

[Path]
PathChanged=/etc/maxnow-schoolpal/credential-version
Unit=maxnow-schoolpal-session-handoff.service

[Install]
WantedBy=multi-user.target
UNIT
sudo -n tee /etc/systemd/system/maxnow-schoolpal-session-handoff.service >/dev/null <<'UNIT'
[Unit]
Description=Reload the SchoolPal observation on credential version change
[Service]
Type=oneshot
ExecStart=/usr/bin/systemctl --no-block restart maxnow-schoolpal-session-probe.service
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
RestrictAddressFamilies=AF_UNIX
CapabilityBoundingSet=
InaccessiblePaths=/etc/credstore.encrypted /run/credentials /var/www
UNIT
sudo -n tee /etc/systemd/system/maxnow-yiruiyun-sync.service.d/10-credential-version.conf >/dev/null <<'UNIT'
[Service]
LoadCredential=credential-version:/etc/maxnow-schoolpal/credential-version
ExecStart=
ExecStart=/usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py --refresh-courses --day 2026-12-19 --credential %d/schoolpal-session --output /var/lib/maxnow-yiruiyun/yiruiyun.json --version %d/credential-version
UNIT
sudo -n systemd-analyze verify /etc/systemd/system/maxnow-schoolpal-session-{probe.service,credential.path,handoff.service} /etc/systemd/system/maxnow-yiruiyun-sync.service
sudo -n systemctl daemon-reload
sudo -n systemctl enable maxnow-schoolpal-session-probe.service maxnow-schoolpal-session-credential.path maxnow-cloud-status.timer
```

仅在旧检查已安全停下且确认新服务可以启动时执行以下操作。检查新单元、监听、计时器均为 active 与 enabled。验证失败不重复启动，先查私有状态的安全类别，回滚时先停新监听和新检查再恢复原安装副本、单元和状态，避免双进程。

```bash
sudo systemctl start maxnow-schoolpal-session-probe.service maxnow-schoolpal-session-credential.path
sudo systemctl start maxnow-cloud-status.service
systemctl is-enabled maxnow-schoolpal-session-probe.service maxnow-schoolpal-session-credential.path maxnow-cloud-status.timer
systemctl is-active maxnow-schoolpal-session-probe.service maxnow-schoolpal-session-credential.path maxnow-cloud-status.timer
systemctl show maxnow-yiruiyun-sync.service -p Result -p ExecMainStatus
cat /var/lib/maxnow-cloud-status/cloud-status.json
```

## 2026-12-20 校宝按需同步与小时观察分离

版本 `1.0.12.56`，`app.js?v=315`，`styles.css?v=330`。以下为当前配置，旧六小时同步和 `maxnow-dance-publish.path` 已停用。保留旧快照供回滚，旧的小时交接命令不再执行。

- 首次进入舞蹈和手动刷新总览同时启动两家独立任务。机构内只刷新本机构。校宝固定路径 `/api/yiruiyun/refresh`，nginx 会话检查后转到 127.0.0.1:8767。提交同源空 JSON，要求 `X-MaxNow-Refresh: 1`，查询状态使用 GET。并发共用任务，完成后 60 秒复用结果。刷新代理没有凭据，只可启动校宝同步单元。原闻道代理及授权规则不变。
- `--refresh-courses` 仅在专属 oneshot 内访问校宝，使用原加密凭据，禁止重定向。按学员端实际菜单只读查询机构开关、绑定学员、排课日和个人课表、开放约课日及列表、课程与课时、上课记录和评价页的上课状态。严禁预约、续费、请假、评价写入、激活和登录。按绑定学员匹配，报名档案可按课程不同，保留同一班级时间的不同机构记录。身份、源编号、原始响应和错误正文不得输出。仅在全流程验证通过后原子替换脱敏数据，失败保留此前结果。
- 生产 `dash/data/yiruiyun.json` 仍在服务器本地排除，链接目标改为 `/var/lib/maxnow-yiruiyun/yiruiyun.json`。模式 0644，目录 0711，仅放脱敏文件。校宝业务任务及小时检查各自持有短期凭据副本，不共享状态文件。云服务状态仅表示小时检查，额外访问会影响闲置判断。业务服务随开机可用，观察仍为临时进程，不自动恢复。
- 在当前受信提交上核验固定脚本及刷新代理源文件后安装。以下创建专属账号、polkit 和单元的命令用于首次部署。升级需另行确认受影响的服务切换。执行前备份原配置、固定脚本、链接和状态。对照下方虚拟主机步骤安装 `server/maxnow-auth-locations.conf`，验证 `nginx -t` 后平滑重载。用本机 8767 做首次只读同步，验证成功且 www-data 可读再原子换链，匿名访问新 API 和数据均须返回 401。

```bash
source=/var/www/maxnow-dashboard/scripts/probe_schoolpal_session.py
set -eu
cd /var/www/maxnow-dashboard
base=/usr/local/lib/maxnow-schoolpal-probe
for acct in maxnow-yiruiyun maxnow-yiruiyun-refresh; do
  getent passwd "$acct" >/dev/null || sudo -n useradd --system --user-group --no-create-home --home-dir /nonexistent --shell /usr/sbin/nologin "$acct"
  test "$(getent passwd "$acct" | cut -d: -f7)" = /usr/sbin/nologin
done
sudo -n install -o root -g root -m 0755 "$source" "$base/probe.new"
sudo -n mv "$base/probe.new" "$base/probe.py"
sudo -n install -o root -g root -m 0644 scripts/ballet_refresh_service.py "$base/ballet_refresh_service.py"
sudo -n tee /etc/polkit-1/rules.d/49-maxnow-yiruiyun-refresh.rules >/dev/null <<'RULE'
polkit.addRule(function(action, subject) {
    if (subject.user === "maxnow-yiruiyun-refresh" &&
        action.id === "org.freedesktop.systemd1.manage-units" &&
        action.lookup("unit") === "maxnow-yiruiyun-sync.service" &&
        action.lookup("verb") === "start") {
        return polkit.Result.YES;
    }
});
RULE
sudo -n tee /etc/systemd/system/maxnow-yiruiyun-sync.service >/dev/null <<'UNIT'
[Unit]
Description=MaxNow read-only SchoolPal course and attendance sync
After=network-online.target

[Service]
Type=oneshot
User=maxnow-yiruiyun
Group=maxnow-yiruiyun
StateDirectory=maxnow-yiruiyun
StateDirectoryMode=0711
LoadCredentialEncrypted=schoolpal-session:/etc/credstore.encrypted/maxnow-schoolpal-probe.cred
ExecStart=/usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py --refresh-courses --day 2026-12-19 --credential %d/schoolpal-session --output /var/lib/maxnow-yiruiyun/yiruiyun.json
TimeoutStartSec=300
UMask=0077
StandardOutput=null
StandardError=null
NoNewPrivileges=yes
ProtectSystem=strict
PrivateTmp=yes
PrivateDevices=yes
ProtectHome=yes
ProtectKernelTunables=yes
ProtectControlGroups=yes
InaccessiblePaths=/etc/credstore.encrypted /var/www /var/lib/private -/etc/maxnow-ballet -/etc/maxnow-auth
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
CapabilityBoundingSet=
UNIT
sudo -n tee /etc/systemd/system/maxnow-yiruiyun-refresh.service >/dev/null <<'UNIT'
[Unit]
Description=MaxNow authenticated SchoolPal refresh broker
After=network.target polkit.service

[Service]
Type=simple
User=maxnow-yiruiyun-refresh
Group=maxnow-yiruiyun-refresh
ExecStart=/usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py --serve-refresh
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
ProtectSystem=strict
PrivateTmp=yes
PrivateDevices=yes
ProtectHome=yes
ProtectKernelTunables=yes
ProtectControlGroups=yes
InaccessiblePaths=/etc/credstore.encrypted /run/credentials /var/www /var/lib/private -/etc/maxnow-ballet -/etc/maxnow-auth -/var/lib/maxnow-yiruiyun
RestrictAddressFamilies=AF_UNIX AF_INET
IPAddressDeny=any
IPAddressAllow=localhost
CapabilityBoundingSet=
UMask=0077

[Install]
WantedBy=multi-user.target
UNIT
sudo -n systemd-analyze verify /etc/systemd/system/maxnow-yiruiyun-{refresh,sync}.service
sudo -n systemctl daemon-reload
sudo -n systemctl enable --now maxnow-yiruiyun-refresh.service
sleep 1
systemctl is-active maxnow-yiruiyun-refresh.service
curl -sf http://127.0.0.1:8767/api/yiruiyun/refresh
```

小时检查交接只用于同一有效凭据、同一天且旧服务正常等待的场景。此次经 Owner 确认切换，停止旧路径监听，停止原校宝检查后在私有状态目录留存 `pre-independent-refresh.json`，仅一次使用 `--continue-hourly` 沿用原始开始时间与成功次数。不可对失败或重启中断的状态续跑。新实验另行确认并去掉交接参数。

```bash
unit=maxnow-schoolpal-session-probe-20261219.service
sudo -n systemd-run --unit="$unit" --service-type=exec \
  -p DynamicUser=yes -p StateDirectory=maxnow-schoolpal-probe -p StateDirectoryMode=0700 \
  -p UMask=0077 -p NoNewPrivileges=yes -p ProtectSystem=strict -p ProtectHome=yes -p PrivateTmp=yes \
  -p StandardOutput=null -p StandardError=null -p Restart=no -p RuntimeMaxSec=infinity \
  -p LoadCredentialEncrypted=schoolpal-session:/etc/credstore.encrypted/maxnow-schoolpal-probe.cred \
  /usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py \
  --credential "/run/credentials/$unit/schoolpal-session" \
  --state /var/lib/maxnow-schoolpal-probe/status.json --day 2026-12-19 --continue-hourly
systemctl is-active "$unit" maxnow-yiruiyun-refresh.service
systemctl show maxnow-yiruiyun-sync.service -p Result -p ExecMainStatus
sudo -n -u www-data test -r /var/www/maxnow-dashboard/dash/data/yiruiyun.json
```

## 2026-12-20 舞蹈总览与校宝个人课表

版本 `1.0.12.55`，`app.js?v=314`，`styles.css?v=329`。下方 20 分钟转一小时的命令仅供历史追溯。当前校宝探针沿用同一凭证、单元名和检查日期，不设截止时间。Owner 同意立即同步并打断当轮闲置。交接前确认原进程处于等待阶段，停止后在私有状态目录留存 `initial-hourly.json`。10:39 首轮完成，此后每轮全部读取成功才等待 3600 秒。每 6 小时和北京时间跨日后首次检查时读取本周一至下周日，校验机构与固定检查日学员一致，失败立即停止，保留上次完整课表。

固定脚本由仓库 `scripts/probe_schoolpal_session.py` 校验后安装到下列路径，root:root 0755，禁止从工作树以特权直接运行。以下为本次交接参数。仅可在同一凭证、同一检查日、原每小时观察仍正常且获准交接时使用 `--continue-hourly`。不得对失败或重启中断的实验自动续跑。重启后保留旧状态，经 Owner 确认新观察后去掉交接参数，复核固定日期仍有可核验的学员课表，并重建下列临时服务和路径监听。

```bash
unit=maxnow-schoolpal-session-probe-20261219.service
sudo -n systemd-run --unit="$unit" --service-type=exec \
  -p DynamicUser=yes -p StateDirectory=maxnow-schoolpal-probe -p StateDirectoryMode=0700 \
  -p RuntimeDirectory=maxnow-dance -p RuntimeDirectoryMode=0711 -p RuntimeDirectoryPreserve=yes -p UMask=0077 -p NoNewPrivileges=yes -p ProtectSystem=strict -p ProtectHome=yes -p PrivateTmp=yes \
  -p StandardOutput=null -p StandardError=null -p Restart=no -p RuntimeMaxSec=infinity \
  -p LoadCredentialEncrypted=schoolpal-session:/etc/credstore.encrypted/maxnow-schoolpal-probe.cred \
  /usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py \
  --credential "/run/credentials/$unit/schoolpal-session" \
  --state /var/lib/maxnow-schoolpal-probe/status.json --day 2026-12-19 --continue-hourly --schedule /run/maxnow-dance/yiruiyun.json

sudo -n systemd-run --unit=maxnow-dance-publish --path-property=PathChanged=/run/private/maxnow-dance/yiruiyun.json \
  -p Type=oneshot -p StateDirectory=maxnow-dance-public -p StateDirectoryMode=0755 -p UMask=0077 \
  -p NoNewPrivileges=yes -p ProtectSystem=strict -p ProtectHome=yes -p PrivateTmp=yes -p PrivateDevices=yes \
  -p CapabilityBoundingSet=CAP_DAC_READ_SEARCH -p RestrictAddressFamilies=AF_UNIX -p IPAddressDeny=any \
  -p 'InaccessiblePaths=-/etc/credstore.encrypted -/run/credentials -/var/www -/var/lib/private' \
  -p StandardError=null -p StandardOutput=null \
  /usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py --publish-schedule
sudo -n systemctl start maxnow-dance-publish.service
systemctl is-active "$unit" maxnow-dance-publish.path
systemctl show maxnow-dance-publish.service -p Result -p ExecMainStatus
sudo -n cmp /run/maxnow-dance/yiruiyun.json /var/lib/maxnow-dance-public/yiruiyun.json
```

路径监听跟踪 DynamicUser 目录的实际文件，首次已有文件时手动启动一次发布服务。发布器无网络、无凭证，仅检查本地白名单字段并原子发布。生产 `dash/data/yiruiyun.json` 软链指向 `/var/lib/maxnow-dance-public/yiruiyun.json`，在服务器 `.git/info/exclude` 单独排除。新部署需核实链接和登录保护，匿名读取应返回 401。不得提交快照、源标识、身份信息或凭证。云服务状态发布仍只读本地探针状态，网页刷新不触发校宝。两周课表与固定检查日共用一个进程，禁止额外定时访问。

## 2026-12-20 校宝改为每小时检查，不设截止时间

- 版本 `1.0.12.54`，`app.js?v=313`。只调整校宝。先更新固定脚本和本地状态发布器，再以同名临时服务接替旧进程。无新增 timer 或 cron。每轮身份与固定日期课表均成功后等待 3600 秒，应用 `durationSeconds=null`，systemd `RuntimeMaxSec=infinity`。首次请求或校验失败即停止，不重试，服务器重启后不自动恢复。
- 切换前确认旧服务仍在运行且未在请求中，停止后将其状态在私有目录内另存为 `initial-20m.json`。使用同一加密凭证、同一日期，且旧状态为 20 分钟运行中时，才可在切换命令中使用一次 `--continue-from-20m`。沿用原开始时间和成功次数，进程内 Cookie 和身份校验基准重新从保存凭证及首次响应建立。首次成功计入累计值，随后才开始间隔一小时的验证。不可对失败状态或新凭证使用交接参数。
- 启动参数如下。仅在已授权的切换时执行，不得因失败自动重建服务。新实验须另行确认日期与凭证，保留旧状态，去掉交接参数。

```bash
unit=maxnow-schoolpal-session-probe-20261219.service
sudo systemd-run --unit="$unit" --service-type=exec \
  -p DynamicUser=yes -p StateDirectory=maxnow-schoolpal-probe -p StateDirectoryMode=0700 \
  -p UMask=0077 -p NoNewPrivileges=yes -p ProtectSystem=strict -p ProtectHome=yes -p PrivateTmp=yes \
  -p StandardOutput=null -p StandardError=null -p Restart=no -p RuntimeMaxSec=infinity \
  -p LoadCredentialEncrypted=schoolpal-session:/etc/credstore.encrypted/maxnow-schoolpal-probe.cred \
  /usr/bin/python3 -IB /usr/local/lib/maxnow-schoolpal-probe/probe.py \
  --credential "/run/credentials/$unit/schoolpal-session" \
  --state /var/lib/maxnow-schoolpal-probe/status.json --day 2026-12-19 --continue-from-20m
systemctl show "$unit" -p ActiveState -p RuntimeMaxUSec -p Restart
```

- 状态读取和停止命令沿用下方说明。发布器兼容旧的定期截止记录与新的 `plannedEndAt=null`，每分钟仅发布本地结果。检查快照中的 `intervalSeconds=3600`、最近成功和累计次数。一次失败需按类别判断，不能单凭此实验推断滑动过期规则。

## 2026-12-19 云服务校宝状态卡

- 版本 `1.0.12.53`，缓存版本 `app.js?v=312`、`styles.css?v=328`。云服务页展示校宝状态，已撤下网卡流量统计。
- `server/maxnow-cloud-status.service` 和同名 timer 安装在 `/usr/local/lib/systemd/system/`。该目录下的 `timers.target.wants/maxnow-cloud-status.timer` 链接到 `../maxnow-cloud-status.timer`。开机后及每分钟运行一次，由 systemd 启动 root 所有的固定脚本 `/usr/local/lib/maxnow-cloud-status/sync_cloud_status.py`。服务禁止联网及访问凭证目录，仅保留 `CAP_DAC_READ_SEARCH` 以读取受保护的本地观察结果，同时检查服务活动状态。更新脚本时安装对应仓库文件，更新单元后执行 `sudo systemctl daemon-reload`。
- 发布器将允许的时间、状态、次数和受控错误类别原子写到 `/var/lib/maxnow-cloud-status/cloud-status.json`。部署目录 `dash/data/cloud-status.json` 为指向该文件的运行时软链接，部署时保留或重建，沿用 nginx 的 `/data/` 登录检查。禁止链接到校宝私有目录、提交线上状态或输出原始异常信息。
- 用 `ssh maxnow 'systemctl list-timers maxnow-cloud-status.timer --no-pager && cat /var/lib/maxnow-cloud-status/cloud-status.json'` 核对发布时刻。前端每分钟读取一次，快照超过 3 分钟或请求失败提示待确认，正常发布但检查超期 2 分钟提示超时。观察程序不在运行且最后记录仍为运行时提示中断。定时发布不会重试或唤醒校宝任务。
- 修复系统采集因 `ballet-sync.log` 不可读而整体失败。按原权限逐项检查，无法读取的任务标为部分未知，仍优先报出可确认的连续失败。使用 `python3 scripts/sync_system_status.py` 单独更新系统与自动化字段。

## 2026-12-19 校宝学员会话独立观察

- Owner 授权验证自己的怡睿韵校宝会话能否在微信退出后使用。通过当前 Windows 账号正常的系统解密能力读取仅 `sph.schoolpal.cn` 的会话，凭证不输出到聊天、命令参数、Git 或日志。Owner 正常退出桌面微信后，本机相关进程为零，服务器已独立通过身份和真实课表查询。
- 校宝学员端使用 `sso-sessionid`，保存记录没有固定 Cookie 到期时间。两小时有效期属于机构开放平台 Token，不适用于此会话。`acw_tc` 的 30 分钟有效期也不代表学员会话时长。
- 只读业务接口为 POST `/sphcapi/User/GetUserInfo`（空 JSON）和 POST `/sphcapi/Class/GetScheduleListByDay`（`day` 日期）。这是网页实际使用的查询接口。请求校验业务 `status=true`、`errorCode=0`、绑定学员、怡睿韵机构及课程机构一致性；HTTP 200 本身不足以表示成功。拒绝重定向及其他端点，不调用预约、取消、请假、登录或激活接口。
- 服务器固定脚本 `/usr/local/lib/maxnow-schoolpal-probe/probe.py` 对应仓库 `scripts/probe_schoolpal_session.py`。host-bound 加密凭证 `/etc/credstore.encrypted/maxnow-schoolpal-probe.cred` 由 root 管理、权限 `0600`，服务通过 `LoadCredentialEncrypted=schoolpal-session:...` 使用短期运行目录。系统提示主机密钥所在磁盘未加密，该机制不等价于全盘加密。不得把解密值写到磁盘或终端。
- 旧阶段（已由上方小时检查接替）：独立 transient service `maxnow-schoolpal-session-probe-20261219.service` 最初按 24 小时启动，随后改为 100 天、失败即停。20 分钟阶段于北京时间 22:56:21 启动并完成首轮，固定检查 `2026-12-19`，课程数为 1。原应用 100 天、systemd 8640120 秒上限均已取消。
- 脱敏状态 `/var/lib/maxnow-schoolpal-probe/status.json` 只含时间、间隔、采样数、课程条数、终止原因；凭证与响应正文不进入日志。`initial.json` 保存独立单次验收结果，`initial-24h.json` 保留被替换代次的状态。观察失败后的 `reason` 需区分传输故障与身份失效，不能把每种失败都解释为凭证过期。
- 这一轮最多证明“每 20 分钟访问时持续可用多久”，不能证明静默闲置寿命或无限续期。当前未修改闻道生产凭证及单元，未向公开 Ballet 数据写入校宝数据。后续按真实采样决定长期同步和凭证更换方案。

读取状态及停止实验使用以下命令。

```bash
ssh maxnow 'sudo cat /var/lib/maxnow-schoolpal-probe/status.json'
ssh maxnow 'systemctl status maxnow-schoolpal-session-probe-20261219.service --no-pager'
ssh maxnow 'sudo systemctl stop maxnow-schoolpal-session-probe-20261219.service'
```

## 2026-12-19 芭蕾成就升级提示越界修复

- Windows 已重新验证通过 `ssh maxnow` 登录。静态版本 `1.0.12.50` 引用 `styles.css?v=326` 和 `app.js?v=310`，保留生产运行数据，仅刷新项目元信息。备份目录为 `/home/ubuntu/maxnow-deploy-backups/20261219-achievement-fit`。

## 2026-12-17 芭蕾顶部概览与成就字号

- 静态版本 `1.0.12.49` 引用 `styles.css?v=325` 和 `app.js?v=309`。保留生产芭蕾快照，仅刷新项目元信息。

## 2026-12-17 芭蕾成就升级提示

- 静态版本 `1.0.12.48` 引用 `app.js?v=309` 和 `styles.css?v=324`。保留生产芭蕾快照，仅刷新项目元信息。

## 2026-12-17 芭蕾成就配图更新

- 静态版本 `1.0.12.46` 引用 `app.js?v=307`，成就图使用 `?v=2`，课时图文件名增加 `-hours`。发布保留生产芭蕾快照，仅刷新项目元信息。

## 2026-12-17 芭蕾成就卡进度精简

- 静态版本 `1.0.12.45` 引用 `app.js?v=306` 和 `styles.css?v=323`。发布保留生产芭蕾快照，仅刷新项目元信息。

## 2026-12-17 取消周六下午三节课

- 12 月 19 日 15:30、16:00、17:30 的预约均逐节预检通过，各提交一次取消。独立实时复查与 10:15:31 的看板同步结果一致，保留周四 18:45 的预约和周六 10:00 的候补（当时排第 2）。每周抢课规则不变。

## 2026-12-17 芭蕾成就卡文案与周五预约

- 版本 `1.0.12.43` 使用 `app.js?v=305`，成就卡以节数或小时数标示档位，保留原配色。
- 12 月 18 日的芭蕾 L1.5 和软开课已逐节取消。独立实时查询与 12 月 17 日 09:59 的看板快照一致，保留 4 节预约和 1 节候补。静态发布保留生产芭蕾数据，仅重新生成项目元信息。

## 2026-12-07 芭蕾转出与停抢周一

- 12 月 7 日 19:45–21:15 张瀚泽在大教室的芭蕾 L2 记为已转出。发布时持共享同步锁，使用当前私有快照离线重建芭蕾 JSON / JS。源账本保留闻道原记录和原同步时间。
- 版本 `1.0.12.41`，配置 schema v16。Fast Path 从周二至周六按每天 L2 → 软开 / 软开课 → L1.5 运行。用私有状态副本执行无网络 preview 生成 15 项公开目标。下次为 12 月 13 日 14:19:35 预热，14:20 开抢。

## 2026-12-06 确认芭蕾手动出勤

- Owner 确认已完成李俊的芭蕾 L1。以 `ubuntu:www-data` 持共享同步锁，用原手动记录键更新状态并发布公开历史。累计 69 节 / 91.5 小时，本周 9 节 / 12 小时。
- 更新前将账本和公开 JSON / JS 备份至 `/home/ubuntu/maxnow-deploy-backups/20261206-manual-confirm-l1-dj7e26_6`。离线重算训练统计，沿用当时的源同步时间。

## 2026-12-06 芭蕾手动待上课登记

- 使用 `ubuntu:www-data` 和共享同步锁登记 12 月 6 日李俊的芭蕾 L1。私有账本与公开 JSON / JS 均复核目标唯一，训练累计维持 68 节 / 90 小时，源同步时间维持原样。
- 写入前将账本和公开数据对备份至 `/home/ubuntu/maxnow-deploy-backups/20261206-manual-plan-l1-rl0qs7ro`。本次通过本地账本登记，课后由 Owner 确认完成。

## 2026-12-04 芭蕾成就剩余进度排版

- 静态发布 `1.0.12.38` 使用 `styles.css?v=321`，节数和课时成就的剩余进度居中显示在数字下方。发布时保留生产芭蕾 JSON / JS 快照并刷新项目元信息。

## 2026-12-04 本周课表标题栏更新

- 版本 `1.0.12.37` 引用 `app.js?v=303`。静态发布保留生产芭蕾 JSON / JS 快照，无需启动闻道同步或重启 nginx。

## 2026-12-04 芭蕾成就整卡翻转与排序

- 静态发布 `1.0.12.36` 使用 `app.js?v=302` 和 `styles.css?v=320`。快进保留生产芭蕾 JSON / JS 快照，刷新项目元信息。

## 2026-12-04 芭蕾课时成就和达成日期

- 静态发布 `1.0.12.35` 使用 `app.js?v=301` 和 `styles.css?v=319`。快进时保留生产芭蕾 JSON / JS 快照，刷新项目元信息。

## 2026-12-04 芭蕾成就卡缩小与总次数位置更正

- 静态发布 `1.0.12.34` 使用 `app.js?v=300` 和 `styles.css?v=318`。快进时保留生产芭蕾 JSON / JS 快照，刷新项目元信息。

## 2026-12-04 芭蕾课程总次数与动作成就

- 静态发布 `1.0.12.33` 使用 `app.js?v=299` 和 `styles.css?v=317`。快进时保留生产芭蕾 JSON / JS 快照，刷新项目元信息。

## 2026-12-03 芭蕾成就展开位置修复

- 静态发布 `1.0.12.32` 使用 `app.js?v=298` 和 `styles.css?v=316`。发布时成对备份、核对生产芭蕾快照，刷新项目元信息。

## 2026-12-03 芭蕾像素收藏卡

- 静态发布 `1.0.12.31` 使用 `app.js?v=297`、`styles.css?v=316`，插画位于 `dash/assets/ballet/achievement-pixel-*.webp`。快进前备份运行数据，发布时保留生产芭蕾 JSON / JS 快照，刷新项目元信息；无需启动闻道同步或重启 nginx。

## 2026-12-03 闻道会话探针切换到新机

- 新机继续使用已通过只读同步验证的现有加密会话，原子更新非敏感凭据版本，按现有交接流程开启新一轮探针。22:29:24 首次认证通过，状态发布为 `running`，随后每 20 分钟检查一次。
- 新机首次检查通过后，停止旧机探针并取消启用旧机的凭据版本监听。旧探针历史保留，旧机状态发布为 `interrupted`。本次切换范围为独立的闻道会话探针，两台机器的周日抢课仍处于已排程状态。

## 2026-12-03 本机管理入口切换

- Windows 上的 `ssh maxnow` 连接 `ubuntu@124.156.230.138`（`VM-0-7-ubuntu`）。旧主机 `43.160.240.244` 只在 Owner 明确要求时按地址显式连接。
- 新机的 `/var/www/maxnow-dashboard` 和实时闻道 runner 已就位。只读验证新机上的 Dash 首页、Dash 数据和 Blog 首页依次返回 302、401、200，并确认 OpenClaw Gateway 监听回环端口 12123。远端 Codex CLI 在常用安装路径中未找到。
- 上述验证覆盖本机连接和新机源站。域名解析、数据完整性和闻道会话需分别验证。

## 2026-12-02 成就卡全宽面板内保持紧凑

- 静态发布 `1.0.12.28` 使用 `app.js?v=295`、`styles.css?v=315`。保留生产芭蕾 JSON / JS 快照，更新静态文件和项目元信息。

## 2026-12-02 芭蕾成就区全宽布局

- 静态发布 `1.0.12.27` 使用 `app.js?v=294`、`styles.css?v=314`。保留生产芭蕾 JSON / JS 快照，更新静态文件和项目元信息。

## 2026-12-02 芭蕾总次数成就

- 静态发布 `1.0.12.26` 使用 `app.js?v=294`、`styles.css?v=313`。保留生产芭蕾 JSON / JS 快照，更新项目元信息。

## 2026-12-02 芭蕾成就对齐

- 静态发布 `1.0.12.25` 使用 `app.js?v=293`、`styles.css?v=313`。保留生产芭蕾 JSON / JS 快照，仅更新项目元信息与静态文件。

## 2026-12-01 芭蕾成就徽章居上

- 静态发布 `1.0.12.24` 使用 `app.js?v=292`、`styles.css?v=312`。保留生产芭蕾 JSON / JS 快照，更新项目元信息，无需触发闻道同步。

## 2026-12-01 芭蕾成就紧凑徽章

- 静态发布 `1.0.12.23` 使用 `app.js?v=292`、`styles.css?v=311`。保留生产芭蕾 JSON / JS 快照，发布更新项目元信息，无需触发闻道同步。

## 2026-12-01 芭蕾成就收藏卡

- 版本 `1.0.12.22` 使用 `app.js?v=291`、`styles.css?v=310` 及 `dash/assets/ballet/achievement-*.webp`。静态发布保留生产芭蕾 JSON / JS 快照，更新项目元信息，无需触发闻道同步。

## 2026-12-01 待达成动作使用最低成就档位

- 静态发布 `1.0.12.21` 使用 `app.js?v=290`、`styles.css?v=309`。保留生产芭蕾 JSON / JS 快照及浏览器确认数据，发布更新项目元信息，无需触发闻道同步。

## 2026-12-01 芭蕾课型成就单卡升级

- 静态发布 `1.0.12.20` 使用 `app.js?v=289`、`styles.css?v=308`。保留生产芭蕾 JSON / JS 快照，更新项目元信息，无需启动闻道同步。验收同一课型在收起和展开时均只有一张卡。

## 2026-12-01 芭蕾成就排序调整

- 静态发布 `1.0.12.19` 使用 `app.js?v=288`、`styles.css?v=307`。保留生产芭蕾 JSON / JS 快照，更新项目元信息。专项确认使用新浏览器键，旧确认不会参与解锁。

## 2026-12-01 芭蕾成就发布

- 版本 `1.0.12.18`，静态页面引用 `app.js?v=287`、`styles.css?v=306`。发布保留现有生产芭蕾 JSON / JS 数据对及其他运行数据，更新 `project-meta.*` 和 `project-status.*`。成就由浏览器计算，发布无需启动闻道同步。校验静态资源、运行数据和匿名访问边界。

## 2026-12-01 芭蕾课程计划布局

- 静态发布 `1.0.12.17`（功能提交 `d2c13a51`），页面引用 `app.js?v=286` 与 `styles.css?v=305`。使用两端 SHA-256 一致的 Git bundle 快进，保留生产芭蕾 JSON / JS 快照。备份目录 `/home/ubuntu/maxnow-deploy-backups/20261201-ballet-course-plan-m7SfWs`。
- 仓库检查与 `nginx -t` 通过。芭蕾 JSON / JS 哈希、记录数、累计课时和数据时间均与发布前一致。没有触发闻道同步。

## 2026-11-30 会员卡发布校验

- 版本 `1.0.12.16` 修复末张会员卡失效时触发的 `parse_error`。发布前成对备份芭蕾 JSON / JS，核对代码快进后启动既有按需只读同步。验收检查服务退出状态、数据时间、缺少总次数的已失效卡和 JSON / JS 一致性。

## 2026-11-23 芭蕾头像分组标题

- 版本 `1.0.12.14`，页面引用 `app.js?v=284`。若标签页还在运行旧脚本，通过新导航加载页面文档。发布验收核对浏览器实际加载的脚本及「已预约」「排队中」两组浮层。

## 2026-11-23 MaxNow 页面 HTML 缓存

- 版本 `1.0.12.13`。受登录保护的 Dash 页面 HTML 返回 `Cache-Control: private, no-cache`，浏览器重新打开页面时向服务器验证资源版本。JS 和 CSS 继续通过 URL 版本与各自缓存规则更新。
- 发布需备份并安装仓库的 `server/maxnow-auth-locations.conf`，执行 `nginx -t` 后 reload。验证登录后的 HTML、CSP 和匿名拦截，以及访问旧标签页时重新加载实际引用的脚本版本。

## 2026-11-23 芭蕾课表头像分组

- 静态发布版本 `1.0.12.12`，页面引用 `app.js?v=283` 和 `styles.css?v=304`。浏览器按课表已有的容量和头像顺序渲染分组。
- 发布时成对备份 `ballet.json` / `ballet.js`，快进后核对数据对哈希和匿名访问边界。发布无需触发闻道同步。

## 2026-11-23 停用服务器 Codex CLI 和用量采集

- 使用 root 的 npm 安装执行 `codex logout`，回读为 `Not logged in` 后卸载 `@openai/codex`。安装目录和命令均已移除。会话历史和最后一份用量账本保留。
- 停用当天先用 root 所有的 `/usr/local/lib/maxnow/refresh_openclaw_token_source.sh` 接管 `MAXNOW-TOKEN-SOURCE-REFRESH`，每小时仅刷新 OpenClaw 源账本。原 root crontab 备份位于 `/var/backups/maxnow-token-sources-Xdhsvm`。
- 已通过原 cron 锁复跑 OpenClaw 采集及 Token 合并。Codex Server 历史 JSON / JS 哈希保持一致，合并后的总账含 OpenClaw、Codex Windows、Codex macOS 和 Codex Server 历史记录。
- 发布 `1.0.12.11` 时，确认线上脚本仅采集 OpenClaw，将 cron 切回仓库入口 `/bin/bash scripts/refresh_token_sources_on_server.sh`，验证通过后归档临时入口。保留原执行时间、锁和日志。

## 2026-11-23 周安排补齐课程浮层

- 版本 `1.0.12.10`，页面引用 `app.js?v=282` 和 `styles.css?v=303`。从 `origin/main` 快进部署前成对备份芭蕾课表 JSON / JS，部署后核对哈希并重新生成 `project-meta.*`。
- 此次浮层复用已有课表快照，部署无需触发闻道同步。发布验收核对页面资源版本、课表数据配对及未登录访问的保护状态。

## 2026-11-22 芭蕾课表提示和报名头像

- 版本 `1.0.12.09`，页面引用 `app.js?v=281` 和 `styles.css?v=302`。发布时先成对备份现有课表 JSON / JS，再从仓库快进。
- Dash 的 `maxnow-security-headers.conf` 在 `img-src` 中允许 `https://thirdwx.qlogo.cn/mmopen/vi_32/`，用于课表报名头像。更新此片段时先备份原配置，通过 `nginx -t` 后 reload。头像仍随登录保护下的课表数据提供。
- 部署后使用既有只读全量同步刷新课表。验收检查 JSON / JS 一致、含头像的课程及图片资源可加载，并确认匿名访问课表文件仍被拦截。

## 2026-11-22 周一、周二预约取消

- 本次取消 11/23 18:45–19:45 张瀚泽大教室软开课、19:45–21:15 张瀚泽大教室芭蕾 L2，及 11/24 18:45–20:15 王嘉豪小教室芭蕾 L2、18:45–19:45 李俊大教室软开课排队。
- 四节均在活动列表中唯一匹配，各自预检返回 `ready` 和零次提交，执行返回 `cancelled` 和一次提交。独立实时查询确认保留圈外五条预约和一条排队。
- `maxnow-ballet-full-sync.service` 成功结束，芭蕾页快照时间为 `2026-11-22T14:39:53+08:00`，六条活动记录与 JSON / JS 配对均已核验。

## 2026-11-15 抢课逐日优先级

- 版本 `1.0.12.06`、配置 schema v15。周一至周六每天按 L2 → 软开 / 软开课 → L1.5 处理，公开计划按同一顺序编号。下次定时抢课为 11 月 22 日 14:20，页面目标周为 11 月 23–28 日。
- 部署时用生产私有状态副本执行无网络 `preview` 发布公开 JSON / JS，保留真实抢课历史。用合成测试和公开计划核对 18 个目标的顺序。

## 闻道生产凭据交接

- 新会话先做隔离实时只读验证，再原子替换生产加密文件，最后原子替换 `/etc/maxnow-ballet/credential-version`。每次使用唯一版本值。systemd path 单元 `maxnow-wenda-session-credential.path` 监听这个最终提交动作。
- `maxnow-wenda-session-handoff.service` 启动 `maxnow-wenda-session-probe@<版本>.service`。探针用 systemd 挂载的生产加密凭据，启动即检查，随后每 1200 秒检查一次。新一代开始后停旧探针，旧日志保留。身份失效时该代次退出，下一次换票据会重新开始。
- 原有五分钟转存及发布定时器继续工作。转存服务按当前代次发布固定目录中的脱敏 JSONL。相关 Python 脚本由 root 安装在 `/usr/local/lib/maxnow-wenda-session/`。安装时用仓库版替换旧转存单元，并移除 v8 的 `20-current-probe.conf`；启动 path 单元后手动启动一次 handoff 接管当前版本。
- 检查命令为 `systemctl is-active maxnow-wenda-session-credential.path`、`systemctl list-units 'maxnow-wenda-session-probe@*.service'` 和读取发布后的 `ballet-session.json`。同一版本交接是幂等的，已结束代次保留历史。服务器重启后需产生新的凭据版本才会开启下一代检查。

## 2026-11-14 恢复闻道每 20 分钟会话检查

- 午后确认上午更换的生产会话已失效。Owner 在电脑微信打开闻道课表后，从本机受控提取新会话，经标准输入加密并通过隔离的实时课表和活动预约检查。更新生产凭据及版本后，15:30 芭蕾完整同步成功。
- 使用同一新会话建立独立 v8 生命周期实验，旧 v6/v7 样本保留。新单元为 `maxnow-wenda-session-lifetime-20261114-v8.service`，使用独立 host-bound 加密凭据，立即检查一次后每 1200 秒只读检查。它是 transient unit，失效时退出，换凭据或重启服务器后需要启动新的实验。
- 现有 `maxnow-ballet-session-log-export.service` 的 `20-current-probe.conf` 指向 v8 脱敏日志。现有转存及发布定时器继续工作，`/etc/maxnow-ballet/session-experiment.json` 仅记录 v8 新代次，15:29 首次认证成功，页面间隔显示 20 分钟。

## 2026-11-14 闻道 HTTP 出口拦截会员卡激活

- 同步、实时查询、普通预约、取消与 Fast Path 在取连接前共用固定方法和路径白名单。激活、激活预检及未知端点被拒绝。独立生命周期探针继续只允许固定课表 GET。
- 移除 OpenClaw 实时芭蕾 skill 中的旧激活指引。部署通过校验 Git bundle 快进，并用无凭据、无网络测试验证底层拦截与白名单。备份目录为 `/home/ubuntu/maxnow-deploy-backups/20261114-wenda-http-guard`。

## 2026-11-14 停用闻道会员卡自动激活

- 普通预约和 Fast Path 共用已激活卡选卡策略。两条请求白名单均移除会员卡详情与激活相关操作，适用卡需要激活时由 Owner 手动操作。
- 部署无需重启服务或修改 timer。使用合成数据验收，保留芭蕾课程数据对、Fast Path 历史和旧激活日志。

## 2026-11-14 闻道生产会话恢复

- 11 月 13 日 14:03，独立探针收到 HTTP 307 登录跳转。次日 09:06，生产同步收到带空会员标识的预约分页脚本，报告 `source_changed` 并保留最后成功快照。同期独立课表和课程卡只读请求返回 `auth_required`。
- Owner 在电脑微信重新登录。新会话通过标准输入生成临时 host-bound 加密凭据，隔离验证实时课表和活动预约成功后，替换生产加密凭据并推进非敏感凭据版本。现有 `maxnow-ballet-full-sync.service` 于 09:13 以 exit 0 完成，`dataAsOf=2026-11-14T09:13:06+08:00`，`cacheState=fresh`，`authHealth=valid`。
- 已核对 11 月 15 日 14:19:35 预热定时器。未触发预约类提交或重启已结束的独立生命周期探针。

## 2026-11-07 本周课表按老师锁定

- 高亮修正版 `1.0.11.97` 使用 `styles.css?v=300`。生产快进备份目录为 `/home/ubuntu/maxnow-deploy-backups/20261107-ballet-teacher-highlight`。备份目录使用 `0700`，静态文件通过正常 `umask 022` 签出并验证 Nginx 工作进程可读。
- 静态发布版本 `1.0.11.96`，页面加载 `app.js?v=277` 和 `styles.css?v=299`。按老师锁定与课表统计都在浏览器内计算。
- 使用经过 SHA-256 校验的增量 Git bundle 快进生产主分支。发布备份为 `/home/ubuntu/maxnow-deploy-backups/20261107-ballet-teacher-focus`，包含原运行数据和部署前文件状态。以部署前后的 SHA-256 核对生产芭蕾 JSON / JS 配对文件。

## 2026-11-01 周一至周三红框四节取消

- Owner 后续截图授权取消 11/02 18:45–19:45 张瀚泽大教室软开、19:45–21:15 张瀚泽大教室 L2；11/03 18:45–19:45 李俊大教室软开排队；11/04 19:00–20:00 张瀚泽小教室软开。
- 既有受保护 Session 与单课 runner 逐节实时唯一匹配，dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1；每节后独立无日期范围 bookings 查询确认消失，无重试或替换目标。
- 最终仅 11/03 18:45–20:15 王嘉豪小教室 L2、11/04 20:00–21:30 张瀚泽大教室 L1.5，两节均 booked。既有 maxnow-ballet-full-sync.service success / exit 0 / inactive，dataAsOf=2026-11-01T21:52:33+08:00，cacheState=fresh，JSON / JS 配对一致；长期规则和服务配置不变。

## 2026-11-01 周四起四节课取消

- Owner 截图授权取消 11/05 18:45–20:15 张瀚泽小教室 L1.5、11/06 18:45–20:15 申昊清小教室 L1.5、11/06 20:15–21:15 申昊清小教室软开课、11/07 15:30–17:00 徐老师大教室 L1.5（排队第 1 位）。
- 通过既有受保护 Session 与单课取消 runner，逐节实时唯一匹配，dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1；每节后独立无日期范围 bookings 查询确认目标消失，未重试或替换目标。
- 最终活动记录仅有 11/02–11/04 的 6 条（5 booked / 1 waitlist）。既有 maxnow-ballet-full-sync.service 只读同步 success / exit 0 / inactive；dataAsOf=2026-11-01T20:15:23+08:00，cacheState=fresh，公开 JSON / JS 配对一致。长期 Fast Path 规则和服务配置不变。

## 2026-10-27 周三 L1.5 取消

- Owner 截图授权取消 2026-10-28 20:00–21:30 张瀚泽 / 大教室「芭蕾L1.5 - 入门+」。既有受保护 Session 实时唯一匹配，取消 runner dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1。
- 独立无日期范围 bookings 查询确认只剩 10/29 张瀚泽小教室及 10/30 申昊清小教室两节 L1.5，均 18:45–20:15 / booked。
- maxnow-ballet-full-sync.service 返回 success / exit 0 / inactive，dataAsOf=2026-10-27T21:50:58+08:00，公开 JSON / JS 配对一致。未调整入口、凭据、timer 或长期策略。

## 2026-10-25 周五 L1.5 老卡重约

- Owner 授权 2026-10-30 18:45–20:15 申昊清 / 小教室「芭蕾L1.5 - 入门+」取消后用老卡预约一次。老卡精确绑定 2026-07-26 至 2027-02-07 的有效卡，实时剩余 3 次；不按同名卡猜测。
- 取消前规则预检提示已预约、禁止重复；零 mutation。既有取消 runner dry-run ready / 0，再 execute cancelled / 1；独立完整 bookings 查询确认目标消失，另两节保留。
- 使用与既有 runner 相同的隔离凭据和只读文件系统，通过标准 book_ballet.run 预检及提交逻辑执行一次性内存选卡约束：仅接受上述有效老卡及官方资格 / 规则通过，不允许顺延新卡或激活；提交前校验 cardid 绑定及最多一次 booking mutation。老卡 dry-run ready / 0，execute booked / 1、activationAttempts=0。未写入新的脚本或改变长期入口。
- 独立完整 bookings 查询确认周三、周四及重约的周五均 booked；实时卡余额仍为老卡 3 / 新卡 36，不以预约推断已扣课。随后既有 maxnow-ballet-full-sync.service 只读同步成功。

## 2026-10-25 下周预约精确取消

- Owner 截图授权只留 10/28 20:00–21:30 张瀚泽大教室、10/29 18:45–20:15 张瀚泽小教室、10/30 18:45–20:15 申昊清小教室三节 L1.5。
- 通过既有受保护 Session 与单课取消 runner，逐节取消 10/26 张瀚泽大教室软开 18:45–19:45 / L2 19:45–21:15，10/27 王嘉豪小教室 L2 18:45–20:15 / 李俊大教室软开候补 18:45–19:45，10/28 张瀚泽小教室软开 19:00–20:00，10/30 申昊清小教室软开 20:15–21:15，10/31 徐老师大教室 L1.5 15:30–17:00。
- 每节 dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1；独立无日期范围 bookings 查询只剩指定三节，均 booked。既有 maxnow-ballet-full-sync.service 为 success / exit 0 / inactive，dataAsOf=2026-10-25T20:07:00+08:00，JSON / JS 配对一致。未改变 timer、凭据、脚本入口或长期预约策略。

## 2026-10-18 训练概览累计数据

- 版本 `1.0.11.89`，`app.js?v=276`：第二排四项从本月改为累计，统一使用全部已完成课程统计；本周、均值和既有布局不变。
- 静态发布通过校验 Git bundle 快进，仅涉及页面脚本、标签、检查与文档 / 元信息，保留生产 `ballet.json` / `ballet.js` 配对数据及其他 runtime 数据；不触发闻道同步或预约类操作。备份目录 `/home/ubuntu/maxnow-deploy-backups/20261018-training-total`。


## 2026-10-18 取消入口分页修复

- 取消 runner 复用完整活动预约分页读取器；WendaCancellationSource 转发固定列表分页读取，不扩大 mutation 端点。旧脚本备份于 `/home/ubuntu/maxnow-deploy-backups/20261018-cancel-pagination/cancel_ballet.py`，部署保留全部运行数据、凭据与 timer。版本 `1.0.11.88`。


- Owner 截图授权取消 2026-10-19 至 10-22 共 7 节（6 个预约、1 个排队）：周一张瀚泽大教室软开 18:45–19:45 / L2 19:45–21:15；周二李俊大教室软开排队 18:45–19:45、王嘉豪小教室 L2 18:45–20:15；周三张瀚泽小教室软开 19:00–20:00 / 大教室 L1.5 20:00–21:30；周四张瀚泽小教室 L1.5 18:45–20:15。
- 每节实时唯一匹配，dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1。独立无日期范围 bookings 查询确认只保留周五 2 节、周六 2 节；maxnow-ballet-full-sync.service 只读同步 success / exit 0 / inactive，dataAsOf=2026-10-18T16:17:30+08:00，公开预约 4 条且 JSON / JS 一致。

## 2026-10-17 取消周日课程

- Owner 授权取消 2026-10-18 15:30–17:00 戴俊瑶「芭蕾L1.5 - 入门+」（小教室）。实时预约精确唯一匹配；取消 runner dry-run 为 ready / mutationAttempts=0，execute 为 cancelled / mutationAttempts=1。
- 独立不带日期范围的 bookings 查询返回空列表；既有 maxnow-ballet-sync.service 只读同步 Result=success / ExecMainStatus=0 / inactive，dataAsOf=2026-10-17T16:38:28+08:00。公开预约为空，手动补录保留，累计 56 节 / 73.5 小时。版本 `1.0.11.87`。


## 2026-10-17 手动上课记录

- Owner 截图唯一对应 2026-10-17 10:00–11:30 徐老师「芭蕾L1-入门」（小教室 / 90 分钟）。写入前私有账本及公开历史均无重复。
- 在共享 sync.lock 下，以 ubuntu:www-data 使用既有归一化、校验和原子写入函数离线补录，公开历史标记 recordOrigin=manual。累计 55 → 56 节、4320 → 4410 分钟（73.5 小时）；dataAsOf 保持 2026-10-17T16:34:45+08:00，不伪造源同步时间。
- 备份：`/home/ubuntu/maxnow-deploy-backups/manual-attendance-20261017-163620/ballet-runtime.tgz`；ledger 保持 ubuntu:www-data 0600。未读取 Session、访问闻道、触发同步或预约类操作。版本 `1.0.11.86`。

## 2026-10-12 删除训练概览累计排

- 版本 `1.0.11.85`，app.js?v=275 / styles.css?v=298；概览保留本周 / 本月 / 均值四列三排，累计排删除，均值分子及下方训练记录累计不变。
- 静态部署备份 `/home/ubuntu/maxnow-deploy-backups/20261012-remove-summary-total`，保护芭蕾配对数据，不触发闻道、同步或抢课；线上登录后视觉未验收。


## 2026-10-12 训练概览四列四排

- 版本 `1.0.11.84`，app.js?v=274 / styles.css?v=297；本周、本月、累计分别一排四项（次数 / 时间 / 课程 / 老师），均值排按每周次数 / 每月次数 / 每周时间 / 每月时间显示。
- 本月以成功快照月份计算，只计已完成课程；老师按上课次数排序，并列先最近完成的课、再按姓名。1800 / 390px 浏览器验证四列同行同顶、同底、同高且无溢出；全仓和 JS 语法检查通过。
- 部署备份 `/home/ubuntu/maxnow-deploy-backups/20261012-training-four-columns`，保护 runtime 芭蕾配对文件，只更新静态页面与元信息；不触发闻道、业务同步或抢课。线上登录后视觉未验收。


## 2026-10-12 训练概览横排与均值

- 当前版本 `1.0.11.83`，app.js?v=273 / styles.css?v=296；训练概览三行三列为本周 / 累计 / 均值。均值使用已完成课程和成功快照截止日，包含空闲日。
- 本地 1800 / 390px 检查同行同顶、同底、同高且无页面横向溢出；全仓与 JS 语法检查通过。部署备份 `/home/ubuntu/maxnow-deploy-backups/20261012-training-summary-rows`，保留芭蕾 JSON / JS 和其他原运行数据，仅更新静态页面和发布元信息；不触发闻道请求、业务同步或抢课。线上登录后视觉未验收。


## 2026-10-12 L2 第二轮抢课

- 当前版本 `1.0.11.82`，schema v14，app.js?v=272；第一轮按周一至周六每天 L1.5 / 软开，全部处理后再按周一至周六处理 L2。公开计划第一轮 01–12，L2 13–18；首轮提前提交仍仅周一 L1.5。
- 部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261012-l2-second-pass`，校验 Git bundle 后快进；保护芭蕾 JSON / JS 和 Fast Path 私有账本，只用状态副本无网络 preview 更新公开计划。原周日 14:19:35 预热 / 14:20 抢课不变；验收不触发预约 / 候补 / 取消 / 激活。


## 2026-10-12 日期优先级改为周一至周六

- 当前版本 `1.0.11.81`，schema v13，app.js?v=271；日期按周一 → 周二 → 周三 → 周四 → 周五 → 周六。首轮提前提交为周一 L1.5，其余目标等发现窗口；每日 L1.5 / 软开 / L2、老师平等、原时间 / 教室 / 多卡策略保留。
- 本地 31 项 Fast Path 测试与全仓检查通过；浏览器下周计划为周一 01–03、周二 04–06，依次至周六 16–18。
- 部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261012-monday-first`，通过校验 Git bundle 快进，保留芭蕾配对文件与 Fast Path 私有状态；仅用状态副本执行无网络 preview 更新公开计划。原周日 14:19:35 预热 / 14:20 抢课 timer 不变，不为验收提交业务 mutation。


## 2026-10-12 抢课 L1.5 / 软开 / L2 优先级上线

- 版本 `1.0.11.80`，配置 schema v12，app.js?v=270；周六优先、工作日周一至周五，每天 L1.5 → 软开 / 软开课 → L2。移除李俊与空白老师优先，老师不参与筛选 / 排序；教室优先与唯一匹配不变。
- 功能提交 `e5a9209c` 通过 SHA-256 一致的 Git bundle 快进部署，备份 `/home/ubuntu/maxnow-deploy-backups/20261012-priority-l15-soft-l2`。仅恢复部署前实际修改的运行数据路径，排除新版 project-meta；芭蕾 JSON / JS 配对哈希和 Fast Path 私有 state.json 哈希不变。
- 用受保护私有状态副本执行无网络 preview，保留原私有账本；公开计划首三项为周六 L1.5 / 软开 / L2，统一“不限老师”。累计运行 / 预约 / 候补为 11 / 75 / 14；课程数据仍为 2026-10-12 21:51:34。
- 31 项 Fast Path 测试、全仓检查、JS 语法、差异空白和 nginx 校验通过。桌面卡片同行同顶 / 同底 / 同高，手机无页面横向溢出（周安排保持内部横向滚动）；本地页面优先编号周六 01–03、周一 04–06。线上登录后的视觉未验收。
- timer active，下一次 10 月 18 日 14:19:35 预热 / 14:20 抢课；nginx / auth active，匿名首页 / 登录 / Fast Path JSON 为 302 / 200 / 401。未启动抢课或业务同步，不访问闻道、不提交预约 / 候补 / 取消 / 激活。


## 豆奶下线（2026-10-11）

豆奶功能已于 2026-10-11 按 Owner 要求下线：不展示、不采集、不保存当前账号、签到或流量数据，删除专用登录凭据和运行文件。旧 #dounai 链接回到首页，浏览器打开新版时清除原豆奶缓存。移除 root 00:05 MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT 和专用运行文件；旧章节仅作操作历史，不再执行其登录、签到或补数命令。已清理 215 个专用 / 数据副本文件，并从 168 份混合部署归档逐项移除豆奶数据；保留条目 SHA-256 校验一致。历史 Git 对象与既有聊天审计不强制改写。

- 静态发布版本 `1.0.11.78`，缓存 app.js?v=269 / styles.css?v=295；服务器通过校验 Git bundle 快进，备份 `/home/ubuntu/maxnow-deploy-backups/20261011-remove-dounai` 排除豆奶数据并保护其他运行数据，芭蕾 JSON / JS 哈希与发布前一致。
- 本地 1600 / 390px 浏览器验证旧 hash 回首页、豆奶缓存清除、无豆奶请求、四个可见页可切换且无页面横向溢出 / JS 错误。服务器一致性、diff、nginx 与匿名 302 / 200 / 401 检查通过；没有登录后的线上视觉验收。

## 2026-10-11 手动待上课确认

Owner 确认 10:00–11:30 李俊大教室芭蕾 L1 入门已完成。等待 `/run/maxnow-ballet/sync.lock` 后，在 `ubuntu:www-data` 身份下备份私有状态与公开 ballet 配对文件，使用既有归一化和校验函数复用同一 manual 键，将 planned 转为 active / attended，并离线重建公开模型。备份位于 `/home/ubuntu/maxnow-deploy-backups/manual-confirm-20261011-*`（0700），ledger 保持 0600；源快照与闻道 lastSuccessAt 不伪造更新。汇总增加 1 次 / 90 分钟，累计 50 次 / 65 小时，本周 6 次 / 8 小时；目标从 manualPlans 消失。未读取 Session、未发起闻道请求、未扣卡或提交任何预约类操作。

## 芭蕾页面即时刷新服务（2026-10-11）

- 完成状态发布 `finishedAt` 与 `durationSeconds`，记录真实任务耗时；前端用同一个顶部状态显示等待计时 / 已同步 / 刷新失败，无弹出提醒。刷新 broker 代码更新后重启该低权限 service，不重启或修改原有同步 / 抢课 timer。同步器周日下午已发布下周时去掉六次无用的过去日期读取，其他同步范围不变。

- 页面进入及右上角刷新按钮 POST `/api/ballet/refresh`，固定空 JSON、`X-MaxNow-Refresh: 1`、Origin `https://dash.maxnow.cn`；GET 同一精确路径查询安全状态。nginx 保留 `auth_request /_auth`，匿名返回 401。
- `maxnow-ballet-refresh.service` 以专用 no-login 用户 `maxnow-ballet-refresh` 监听 `127.0.0.1:8766`；无凭据、私有账本、卡激活 journal 访问权，文件系统只读，空 capabilities 与 NoNewPrivileges。
- 安装 `server/maxnow-ballet-refresh.rules` 到 `/etc/polkit-1/rules.d/49-maxnow-ballet-refresh.rules`（root:root 0644），只授权该用户 `org.freedesktop.systemd1.manage-units` 的 verb=start、unit=maxnow-ballet-full-sync.service。它没有 sudoers 授权。
- 安装 service 到 `/etc/systemd/system/`，执行 daemon-reload 和 enable --now；将仓库 `server/maxnow-auth-locations.conf` 更新到现有同名 nginx snippet，先 `nginx -t` 再 reload。未新增 timer，原有同步 / 抢课 timer 不变。
- 请求锁合并同进程并发与已有 full-sync，完成 60 秒内复用结果；检查 systemd 实际执行开始标记、Result 和退出码，最多等 330 秒。full-sync 的共享锁争用、失败或超时不报成功；前端最多等 360 秒，保留最后成功内容。
- 验收检查匿名 401、带有效会话的 GET / 同源 POST、跨站 POST 403、并发共享任务、完整同步后页面重读，并以专用用户确认不能 start 其他 unit。回滚时停用刷新 service 并移除该 polkit 规则 / 精确 nginx location，保留原有同步 timer 与运行数据。

这个文件记录 MaxNow 服务器的 SSH 连接方式、前端静态站部署方式和常用排障命令。

## 2026-10-11 课程卡切换与主次层级

- 版本 `1.0.11.59`，缓存 `app.js?v=259` / `styles.css?v=289`；仅修改静态课程卡布局及状态选择浮层。部署成对保护生产 `ballet.json` / `.js`，备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-course-card-picker`，不触发闻道同步或预约操作。
- 本地脱敏三卡数据验证桌面 / 手机浮层边界、三状态切换、滑动与刷新选卡保持和键盘 / Esc / 外部关闭；线上无登录后的视觉验收。

## 2026-10-11 未激活会员卡同步修复

- 今天 09:00 rolling 首次返回 `source_changed`。隔离凭据下只读复核定位到会员卡解析：新增卡状态明确为“未激活”，有效期字段仅 `~`，无总次数；其余使用中 / 已失效卡格式正常，未发生认证错误。
- 版本 `1.0.11.58`，缓存 `app.js?v=258`；增加状态专属解析和 UI，保留源余额、空日期 / 未知总次数、不做预测。38 项同步测试及三状态浏览器验收覆盖不影响其他卡与累计数据。
- 静态部署先成对保护 `ballet.json` / `.js`，备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-unactivated-membership`；部署验收后仅通过既有 isolated rolling unit 执行一次只读同步恢复 freshness，不操作预约、候补、取消或转课。

## 2026-10-11 训练记录轻量布局

- 进度条质感修正版本 `1.0.11.57`，仅将分类轨道恢复原有 7px；样式缓存 `styles.css?v=288`，脚本缓存不变。部署继续保护服务器权威芭蕾数据对，备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-training-bar-weight`。

- 版本 `1.0.11.56`，缓存 `app.js?v=257` / `styles.css?v=287`。累计 / 月均 / 周均 / 手动补录合成摘要，三组分类每行同时展示节数和小时，各自切换排序与进度条指标；范围切换保留排序，本月 / 今年趋势继续保留。
- 本地 1800 / 1280 / 860 / 390px 浏览器验收无页面横向溢出，桌面三列同顶同底；真实数据级别从次数第一的软开切到时间第一的 L1，独立排序、双数值、进度条、范围切换及空状态均通过。无登录后的线上视觉验收。
- 静态部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-training-summary`；通过校验 Git bundle 快进并成对保留 `ballet.json` / `.js`，其哈希、49 节 / 3810 分钟与待上课计划保持不变。仅更新页面与元信息，不操作闻道或启动同步任务。

## 2026-10-11 手动待上课登记

- Owner 截图红框唯一匹配 2026-10-11 10:00–11:30 李俊 / 大教室「芭蕾L1-入门」，90 分钟。核对时北京时间 09:24 尚未开课；Owner 明确选择“先登记为待上课”，因此不写为已上课，也不操作闻道预约。
- 私有 `attendance-ledger.json` 增加 manual 稳定键记录，状态 `recordState=planned / attendanceStatus=planned`；以 `ubuntu:www-data` 身份在 `/run/maxnow-ballet/sync.lock` 非阻塞锁下写入并保留 `0600`。公开 `ballet.*` 仅增加脱敏 `manualPlans`；49 节 / 3810 分钟、4 节 / 300 分钟手动已上课与业务同步 freshness 均保持原样。课后须 Owner 明确确认才转为已上课。
- 登记备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-manual-pending-l1`；静态部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-manual-pending-ui`。34 项同步测试验证计划不进入累计 / 周完成 / 预约统计，完整同步保留计划；本地 1800 / 390px 浏览器计划可见且无横向溢出，服务器一致性、nginx 与认证边界检查通过。没有登录后的线上视觉验收。
- 版本 `1.0.11.55`，页面缓存 `app.js?v=256` / `styles.css?v=286`；没有访问闻道、读取凭据或手动触发同步、Fast Path、预约、候补、取消、转课。

## 2026-10-11 全部统计增加手动补录

- Owner 澄清“手动抢课”实际指手动补录的上课记录。全部次数卡 / 时间卡各增加“其中手动补录”一行；仅汇总公开记录中 `recordOrigin=manual` 的已上课记录，属于累计总量子集，不额外相加。当前快照手动补录 4 节 / 5 小时；本月 / 今年隐藏该行，旧缓存来源或时长缺失时显示“—”。
- 版本 `1.0.11.54`，缓存 `app.js?v=255` / `styles.css?v=285`。本地生产快照预览在 1800 / 1280 / 860 / 390px 无横向溢出；普通闻道记录、已取消手工记录、缺来源 / 时长与范围切换验证通过，服务器一致性与 nginx 配置检查通过。没有登录后的线上视觉验收。
- 备份 `/home/ubuntu/maxnow-deploy-backups/20261011-manual-training-totals` 保存完整 `dash/data`、修改清单、部署脚本及数据对哈希。代码通过双端 SHA-256 校验的 Git bundle 快进，原运行态数据恢复后仅刷新项目元信息与 Token 汇总；部署前芭蕾更新点 `2026-10-10T22:00:01+08:00`，JSON / JS 哈希 `eebc8a9e...0e848d` / `6be2ee26...9cb84` 保持不变。服务与 timer 状态及匿名 `302 / 200 / 401` 边界通过，没有手动触发课程同步或预约类 mutation。

## 2026-10-11 全部训练统计均值上线

- 版本 `1.0.11.53`，页面缓存 `app.js?v=254` / `styles.css?v=284`；全部范围移除两张每周热力图，累计次数 / 时间卡分别展示月均与周均。本月日历热力和今年月折线保留。均值按首个训练日到成功数据更新日的含首尾日历跨度，包含零课日；周按 7 天、月按 30.4375 天折算。
- 使用脱敏生产快照进行本地浏览器验证：1800 / 1280 / 860 / 390px 无整页横向溢出，累计卡内月均 / 周均同顶同底同高且等宽；本月 / 今年 / 全部切换正确。跨年、空记录、无效快照日期、未来记录和单日跨度校验通过。截图来自本地浏览器，线上登录后的视觉效果未验收。
- 部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-training-averages` 保存完整运行数据、修改清单、部署脚本与芭蕾数据对哈希；Git bundle 双端 SHA-256 校验，代码快进后仅恢复原先修改的运行数据，再生成项目元信息与 Token 汇总。芭蕾 `dataAsOf=2026-10-10T22:00:01+08:00`，JSON / JS 哈希保持 `501b87b0...f0d3798` / `a80a5428...cf330d`。
- 服务器一致性检查、`git diff --check`、`nginx -t` 与服务 / timer 状态及匿名 `302 / 200 / 401` 认证边界通过。此次只部署页面，不手动访问闻道或触发同步、抢课、预约、候补、取消及转课。

## 2026-10-11 课程卡单面板上线

- 课程卡 UI 提交 `13c50355` 已由现有自动拉取带到服务器；复验时服务器与 `origin/main` 同为 `cd4af41f`，版本 `1.0.11.51`，页面引用 `styles.css?v=283` / `app.js?v=253`。右侧会员卡列表已合并为标题栏下拉选择器。
- 上线复验通过 `scripts/check.py`、`git diff --check`、`nginx -t`；nginx、认证服务及 rolling / full / booking-fast / session-status 四个 timer 均 active，匿名首页 / 登录 / 芭蕾 JSON 返回 `302 / 200 / 401`。芭蕾 JSON / JS 哈希保持 `501b87b0...f0d3798` / `a80a5428...cf330d`，`dataAsOf=2026-10-10T22:00:01+08:00`。
- 部署记录补齐版本为 `1.0.11.52`，发布前备份完整运行数据并仅暂存运行数据修改，代码快进后恢复原修改文件，再刷新项目元信息与 Token 汇总。备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-ballet-card-single-panel`。没有手动触发闻道同步或课程 mutation。
- 本地桌面与 390px 窄屏几何、下拉选卡及键盘切换已通过；本次没有带登录会话的线上浏览器视觉验收。

## 2026-10-09 芭蕾趋势图顺序更正上线

- 按 Owner 更正，训练记录底部趋势图在宽屏改为左上课节数、右训练时间；上方统计卡仍是上排节数、下排时间。版本 `1.0.11.50`、`styles.css?v=282`，提交 `64b902f4` 已合入 `origin/main`。本地浏览器在 1600 CSS 像素宽度验证两图左右同顶同高，在 390 像素宽度验证节数在前、时间在后且页面无横向溢出。
- 服务器无法用自身密钥访问 GitHub SSH 443，因此使用本机生成且双端 SHA-256 一致的增量 Git bundle，服务器 `git bundle verify` 后快进至 `64b902f4`。部署备份为 `/home/ubuntu/maxnow-deploy-backups/20261009-002418-ballet-trend-64b902f4`，保存完整 `dash/data`、修改清单、部署脚本及芭蕾数据对哈希。
- 运行态数据已恢复；芭蕾 `ballet.json` / `.js` 哈希分别保持 `db37b859...25d1675` / `b627432e...18b2a7`，`dataAsOf=2026-10-09T00:09:06+08:00`。项目元信息和 Token 汇总已重新生成。服务器 `HEAD == origin/main`，`scripts/check.py`、`git diff --check`、`nginx -t` 通过；nginx、认证服务及四个芭蕾 timer 均 active，匿名首页 / 登录页 / 芭蕾数据为 `302 / 200 / 401`。这次未手动访问闻道，也未触发预约、候补、取消、转课或抢课；未取得带登录会话的线上视觉验收。

## 2026-10-09 截图圈选三节课程取消

- Owner 红框指定的三节活动预约在 00:06:30 的闻道实时列表中逐项精确匹配：10 月 9 日 18:45–20:15 芭蕾 L1.5－入门+ / 申昊清 / 小教室，10 月 9 日 20:15–21:15 软开课 / 申昊清 / 小教室，10 月 10 日 19:00–20:00 舞姿（基础） / 张瀚泽 / 小教室；三节均为已预约，且均在官方取消截止时间之前。
- 每节分别得到 `ready / mutationAttempts=0` 的 dry-run，execute 各只产生一次取消 mutation 并返回 `cancelled`。每节后独立调用无日期范围的实时活动预约查询确认目标消失，00:08:51 的最终活动列表为空；没有替换为相似课程或重试未知结果。
- `maxnow-ballet-sync.service` 随后以 `Result=success / ExecMainStatus=0` 完成一次业务只读同步；公开面板 `dataAsOf=2026-10-09T00:09:06+08:00`、`cacheState=fresh`、`upcoming.records=[]`，JSON / JS 包装一致，`scripts/check.py` 通过。未修改闻道凭据、抢课规则或定时器。

## 2026-10-09 芭蕾训练分布名称字号收紧上线

- 版本 `1.0.11.48`，`styles.css?v=281`；训练记录的课程类型、课程级别与授课老师名称统一为 `12px`，总量数字和图表未调整。本机通过 GitHub SSH 443 合入 `origin/main`；服务器用 SHA-256 校验并通过 `git bundle verify` 的增量 bundle 从 `e8b667c3` 快进到 `4df96a53`，同时包含并行上报的 macOS Codex 用量提交。
- 备份位于 `/home/ubuntu/maxnow-deploy-backups/20261009-ballet-label-size-4df96a53`，包含完整 `dash/data`、部署前修改清单、芭蕾数据对哈希及部署脚本。只暂存并恢复原本修改的运行数据文件，再生成项目元信息和 Token 汇总。芭蕾 `ballet.json` / `.js` 的 SHA-256 保持 `3fb2c313...4aab474` / `46bbb4bc...e4cf4`，`dataAsOf=2026-10-08T22:00:01+08:00`、49 节、3810 分钟未变。
- 服务器 `scripts/check.py`、`git diff --check`、`nginx -t` 通过；nginx、认证服务及四个芭蕾 timer 均 active，匿名首页 / 登录页 / 芭蕾数据返回 `302 / 200 / 401`。未手动访问闻道或触发预约、候补、取消、转课、抢课；未取得带登录会话的线上视觉验收。

## 2026-10-08 芭蕾卡片与训练指标布局修正上线

- `326b3258` 经本机 GitHub SSH 443 推送到 `origin/main`，再用两端 SHA-256 一致并通过 `git bundle verify` 的增量 bundle 快进部署到服务器。版本 `1.0.11.47`，页面引用 `app.js?v=252`、`styles.css?v=280`：右侧会员卡类型点击即时切换；训练次数与时间拆成上、下两排独立统计卡；宽桌面趋势图左时间、右次数。
- 备份位于 `/home/ubuntu/maxnow-deploy-backups/20261008-ballet-metric-layout-326b3258`，包含完整 `dash/data`、部署前运行态修改清单、芭蕾数据对哈希和部署脚本。仅暂存并恢复原本修改的运行态数据文件，再重新生成项目元信息及 Token 汇总。芭蕾 `ballet.json` / `.js` 哈希分别保持 `3fb2c313...4aab474` / `46bbb4bc...e4cf4`；`dataAsOf=2026-10-08T22:00:01+08:00`、49 节、3810 分钟保持不变。
- 本地浏览器几何验证：1800 / 1501 宽度下两排各四卡同顶同底、趋势图左右等宽；窄屏单列且整页无横向溢出。模拟第二张会员卡点击后滚动位置立即到位且选中态同步。服务器 `scripts/check.py`、`git diff --check`、`nginx -t` 通过；nginx、认证服务及四个芭蕾 timer 均 active，匿名首页 / 登录页 / 芭蕾数据返回 `302 / 200 / 401`。未手动访问闻道或触发预约、候补、取消、转课、抢课；未取得带登录会话的线上视觉验收。

## 2026-10-08 侧栏与芭蕾训练记录界面上线

- `origin/main` 的三项 UI 改动经 Git bundle 从 `f6f641e8` 快进部署到 `7a3a2b61`，版本 `1.0.11.46`，页面引用 `app.js?v=251` 与 `styles.css?v=279`：暂时移除生活、同行记入口；课程卡新增可滚动类型列表；训练记录移除历史列表并同时展示时间、节数及两张全宽图表。
- 服务器 GitHub SSH 443 仍返回 `Permission denied (publickey)`；本机通过已验证的 SSH 443 推送主分支，增量 bundle 在两端 SHA-256 一致并通过 `git bundle verify`。部署备份位于 `/home/ubuntu/maxnow-deploy-backups/20261008-231903-training-ui`，包括完整 `dash/data`、运行态修改清单与部署前 Git 状态；只暂存并恢复原本修改的运行数据路径，不用旧备份覆盖新提交的用量源文件。
- 芭蕾 `ballet.json` / `ballet.js` 的 SHA-256 在部署前后分别保持 `3fb2c313...4aab474` / `46bbb4bc...e4cf4`，`dataAsOf=2026-10-08T22:00:01+08:00`，累计 49 节、3810 分钟。服务器重新生成项目元信息和 Token 汇总，`scripts/check.py`、`git diff --check`、`nginx -t` 通过；nginx、认证服务及芭蕾同步、完整同步、抢课、Session 状态 timers 均 active。匿名首页 / 登录页 / 芭蕾数据返回 `302 / 200 / 401`。
- 本地浏览器在宽屏和 390px 手机宽度验证课程卡切换、训练统计双图及无整页横向溢出；未取得带登录会话的线上视觉验收。本次没有手动访问闻道或触发预约、候补、取消、转课、抢课。

## 2026-10-07 芭蕾课程卡样式收敛上线

- UI 提交 `87d9c3cf` 已经由校验哈希的 Git bundle 快进部署到服务器；版本 `1.0.11.43`，页面引用 `styles.css?v=276` 和 `app.js?v=248`。课程卡改用芭蕾页其他模块的白底、细边框、轻阴影和紧凑进度信息。
- 部署前完整备份服务器运行数据至 `/home/ubuntu/maxnow-deploy-backups/20261007-2203-ballet-card-ui/dash-data.tgz`，部署后恢复；芭蕾 `ballet.json` 与 `ballet.js` 的 SHA-256 和部署前一致，`dataAsOf=2026-10-07T22:00:00+08:00`，训练累计 48 节 / 62 小时。同步更新已提交的 macOS Codex 用量源数据，并重新生成 Token 汇总与项目元信息。
- 服务器 `scripts/check.py`、`git diff --check`、`nginx -t` 通过；nginx 与认证服务 active，芭蕾相关 timer 保持原状态。未认证首页 / 登录页 / 芭蕾数据返回 `302 / 200 / 401`。本地预览在 390、1800、2100 CSS 像素宽度下无横向溢出，桌面端顶部三列同高；线上认证后的浏览器视觉检查因浏览器连接不可用未完成。
- 本次仅部署静态页面与文档，没有手动访问闻道或触发芭蕾同步、抢课、预约、候补、取消、转课。

## 2026-10-06 课程取消、预约与预约分页入口修复

- Owner 红框中的三节活动记录逐项实时匹配：10 月 7 日 19:00–20:00 张瀚泽小教室软开课、20:00–21:30 张瀚泽大教室芭蕾 L1.5，以及 10 月 8 日 18:45–19:45 李俊大教室软开课候补第 4 位。三节各经 `ready / mutationAttempts=0` 预检与单次取消，并逐节用独立 `bookings` 查询确认消失；同时间张瀚泽小教室 L1.5 预约仍在。
- 普通预约首次预检因 `WendaBookingSource` 未转发活动预约分页方法而在首页之后的读取中止，没有产生预约 mutation。修复只增加转发方法，委托共用读取器执行固定、非业务 mutation 的分页 POST；本地后续分页目标测试通过。服务器原脚本备份于 `/home/ubuntu/maxnow-deploy-backups/20261006-booking-pagination-hotfix/book_ballet.py`。
- 修复后，10 月 7 日 09:30–11:00 张瀚泽小教室芭蕾 L1.5 与 11:00–12:00 张瀚泽小教室软开课分别经 `ready / mutationAttempts=0` 预检、单次预约和独立 `bookings` 查询确认为 `booked`。业务只读同步成功；`dataAsOf=2026-10-06T22:16:50+08:00`、`cacheState=fresh`，面板周安排与 upcoming 一致，`scripts/check.py` 通过。
- 本次未修改凭据、自动抢课规则、timer 或其他预约。修复脚本最初从本地经校验哈希的 SSH 拷贝热更新，随后以正式 Git 提交归档；服务器部署保留运行态 `dash/data`，并让脚本回到已提交的干净代码状态。

## 2026-09-28 打开与刷新加载优化

- 功能提交 `a3cf1aaf` 已通过 SHA-256 校验的 Git bundle 从 `5306db0f` 快进部署；版本 `1.0.11.41`，`app.js?v=247` 在 HTML head 使用 defer。当前页先恢复最后成功缓存，各数据源独立到达后渲染，12 秒超时回退；芭蕾封面自动预生成等待页面数据加载结束。
- 备份 `/home/ubuntu/maxnow-deploy-backups/20260928-dashboard-startup/dash-data.tgz`，运行态修改另存为 `dashboard-startup-runtime-backup` stash。恢复完整运行数据后仅重新生成项目元信息；芭蕾 JSON / JS 哈希和 wrapper 一致性通过，`dataAsOf=2026-09-28T22:46:50+08:00` 保持不变。
- 本地与服务器一致性检查、JavaScript 语法与 `git diff --check` 通过；服务器 `nginx -t` 通过，nginx / auth 均 active，匿名首页 / 登录页 / 芭蕾数据为 `302 / 200 / 401`。未修改 nginx 配置或启动业务同步、抢课与预约类操作。
- 诊断时服务器本机登录页约 0.04 秒，本机经代理约 1.57 秒、直连约 2.98 秒；公网网络握手仍有延迟，不能把前端优化当作网络已经恢复。模拟附属请求延迟 1.5 秒时，课程数据渲染由约 1.51 秒降至 0.06 秒；内置浏览器连接失败，本次未取得真实浏览器视觉测速结果。

## 2026-09-28 训练分布时间排序修正上线

- 上一版仅让“课程类型”按时间排序，未覆盖“课程级别”和“授课老师”；本次让三张分布卡在“时间”模式都按累计分钟数降序，“节数”模式仍按课次数降序。版本 `1.0.11.40`，页面脚本 `app.js?v=246`。
- 功能提交 `7dbbbc20` 经校验的 Git bundle 从服务器 `1065b685` 快进部署；备份 `/home/ubuntu/maxnow-deploy-backups/20260928-all-distribution-time-sort` 包含完整 `dash/data`、运行态修改清单和芭蕾 JSON / JS 哈希，运行态 stash 为 `56c17bbfa14e0d635fe6602d23633f0a06a3f05c`。恢复服务器运行态数据后重新生成项目元信息。
- 本地模拟真实统计验证了两种指标下的顺序；服务器 `scripts/check.py`、`git diff --check`、`nginx -t` 通过，`ballet.json` / `ballet.js` SHA-256 与部署前相同。线上 44 节 / 57 小时数据按时间应显示课程级别 L1 24 → 软开 17 → L1.5 12 → L2 3 → 肌肉素质 1 小时；老师为张瀚泽 27.5 → 李俊 11.5 → 徐老师 6 → 王嘉豪 5 → 戴俊瑶 4 → 申昊清 3 小时。页面文件包含 `app.js?v=246`，未认证首页仍为 302。
- 本次没有访问闻道，也没有触发芭蕾同步、抢课、预约、候补或取消。

## 2026-09-28 圈选课程取消复核

- Owner 截图指定的五节课已逐项精确匹配日期、起止时间、课程、老师和教室：9 月 29 日李俊大教室软开课及芭蕾 L1 两节候补；10 月 1 日、2 日张瀚泽小教室芭蕾 L1.5，以及 10 月 2 日晚软开课三节预约。
- 复用既有受保护 Session 和单课取消 runner；每节先 `ready / mutationAttempts=0`，后单次 execute 得到 `cancelled / mutationAttempts=1`。各次独立 bookings 查询通过，最终 `2026-09-28T22:46:26+08:00` 活动列表为空。
- 随后仅启动一次既有 rolling 业务只读同步，服务回到 `inactive / success / exit 0`；公开 `dataAsOf=2026-09-28T22:46:50+08:00`、`upcoming.records=[]`、JSON / JS 完全一致，历史仍为 44 节 / 57 小时，同步 `changedRecords=0`。
- 没有修改脚本、凭据、自动抢课规则或 timer，也没有新增预约、候补或转课。

## 2026-09-28 课程类型时间排序上线

- 将训练记录“课程类型”在时间指标下改为按累计分钟数降序；节数指标仍按课次降序，课程级别和老师排序不变。版本 `1.0.11.39`，页面脚本 `app.js?v=245`。
- 从主分支提交 `6cc813e7` 制作并校验 Git bundle，服务器从 `fe5f6964` 快进；部署备份 `/home/ubuntu/maxnow-deploy-backups/20260928-course-type-time-sort` 保存完整 `dash/data`、运行态修改清单和芭蕾 JSON / JS 哈希，运行态 stash 为 `67e5825c2028b1ccd241c8de7693c0c3e23d1def`。恢复运行态数据后重新生成项目元信息。
- 本地和服务器 `scripts/check.py`、`git diff --check` 与 `nginx -t` 检查通过；服务器 `ballet.json` / `ballet.js` SHA-256 与部署前一致，线上页面文件的新脚本条件和 `app.js?v=245` 已确认。未认证首页仍返回 302，芭蕾预约快照仍为空。
- 只部署静态代码与仓库文档，没有访问闻道，也没有触发芭蕾同步、自动抢课、预约、候补或取消。

## 服务器

```text
Host: 124.156.230.138
SSH alias (Owner macOS / Windows): maxnow
Port: 22
User: ubuntu
Domain: dash.maxnow.cn
Repo root: /var/www/maxnow-dashboard
Dash web root: /var/www/maxnow-dashboard/dash
Blog web root: /var/www/maxnow-dashboard/blog
Web server: nginx
```

Owner 的 Mac 和 Windows 电脑都可以用同一条命令登录当前服务器。Mac 上的别名配置在 `~/.ssh/config`。

```sh
ssh maxnow
```

两端都可以用以下命令检查连接。2026-12-17 在 Mac 上验证通过，主机名为 `VM-0-7-ubuntu`，登录用户为 `ubuntu`。

```sh
ssh maxnow "hostname && whoami && uptime"
```

如果 SSH 在 `kex_exchange_identification` 阶段断开，先检查本地是否走了代理 / TUN 网卡。之前失败原因是 SSH 流量走了 `Meta` 代理网卡；关闭代理后，连接从 `WLAN` 出口恢复正常。

## 当前部署状态

2026-06-16 已完成首次静态站部署，2026-06-17 已切换为同仓库双出口部署：

```text
/var/www/maxnow-dashboard
```

该目录来自 GitHub 仓库；nginx 的两个站点根目录分别指向：

```text
dash.maxnow.cn -> /var/www/maxnow-dashboard/dash
blog.maxnow.cn -> /var/www/maxnow-dashboard/blog
```

Git 来源：

```text
ssh://git@ssh.github.com:443/V-ioi-V/MaxNow.git
branch: main
```

当前 nginx 配置：

```text
/etc/nginx/sites-available/maxnow-dashboard
/etc/nginx/sites-enabled/maxnow-dashboard
```

站点访问：

```text
https://dash.maxnow.cn
https://blog.maxnow.cn
```

当前 HTTPS 已启用，HTTP 请求会跳转到 HTTPS。`blog.maxnow.cn` 证书由 certbot 在 2026-06-17 申请，当前到期日为 2026-09-15，certbot 已配置自动续期。

`maxnow.cn` 当前权威 DNS 仍由 DNSPod 托管：

```text
achernar.dnspod.net
cylinder.dnspod.net
```

2026-07-10 曾短暂评估 Cloudflare Access，最终因 Zero Trust Free 仍要求付款方式而放弃；nameserver 已恢复到 DNSPod。服务器上保留 `cloudflared 2026.7.1` 二进制，但未安装 tunnel service、未配置 token、没有运行进程，不属于当前流量路径。删除该软件包前仍需 Owner 单独确认。

2026-07-10 已将私人 Dash 从浏览器原生 Basic Auth 弹窗升级为 MaxNow 自定义登录页：

```text
dash.maxnow.cn -> 自定义登录页 + nginx auth_request
session auth -> maxnow-auth.service (127.0.0.1:8765)
session cookie -> 7 天，HttpOnly + Secure + SameSite=Strict
dash page / assets / data -> 均需有效会话
blog.maxnow.cn -> 保持公开
credential file -> /etc/nginx/.htpasswd-maxnow (root:www-data 0640)
session secret -> /etc/maxnow-auth/session.key (root:www-data 0640)
security headers -> /etc/nginx/snippets/maxnow-security-headers.conf
nginx version -> hidden by server_tokens off
```

未认证访问 Dash 首页应 `302` 跳转 `/login`，登录页返回 `200`，直接访问 `/data/` 返回 `401` 且不再触发浏览器原生弹窗。`scripts/sync_system_status.py` 会把最终落到 `/login` 识别为 `Login` 健康状态。真实用户名、密码、哈希和会话密钥不得写入仓库或服务器手册。

2026-07-25 已完成 OpenClaw 与服务器入口加固：

```text
Tencent firewall -> 80/443 对公网开放；22 仅允许 Owner 当前公网 IPv4 /32
OpenClaw Gateway -> 仅监听 127.0.0.1:12123 和 [::1]:12123
unused public ports -> 12123/16980/3000 无腾讯云公网放行规则
Control UI -> allowInsecureAuth=false, dangerouslyDisableDeviceAuth=false
gateway auth -> 10 次/分钟，连续失败锁定 5 分钟
browser SSRF -> dangerouslyAllowPrivateNetwork=false
third-party plugin allowlist -> memory-tencentdb, openclaw-weixin
OpenClaw config/session files -> 0600
OpenClaw session directories -> 0700
Gateway service -> UMask=0077
```

Control UI 不再支持从公网直接打开。需要临时维护时，从 Owner 已获准的网络建立 SSH 隧道，并保持 Gateway 仍为 loopback：

```powershell
ssh -L 12123:127.0.0.1:12123 maxnow
```

本次配置和脚本修改前的 root-only 备份：

```text
/root/.openclaw/openclaw.json.20260725_224341.bak
/root/.openclaw/openclaw.json.20260725_224907.pre-allowlist.bak
/root/.config/systemd/user/openclaw-gateway.service.20260725_224557.bak
/root/.openclaw/workspace/skills/tencent-docs/generate_slide.js.20260725_2304.bak
```

深度审计从 `4 critical / 19 warn` 降至 `2 critical / 12 warn`。剩余两个 critical 均为静态代码模式提示：禁用且未进入 allowlist 的 Discord 插件包含用于音频转码的 `spawn`；腾讯文档幻灯片脚本仍需启动 `mcporter`，但已从 shell 字符串拼接改为 `execFileSync` 参数数组，消除了参数进入 shell 的路径。剩余 warn 主要来自禁用插件安装元数据，以及微信 / 腾讯云记忆插件正常的文件读取和网络发送能力；不要为了清零扫描数字盲目升级或删除插件，变更前应单独评估兼容性。

复验标准：

```text
nginx / maxnow-auth / ssh / openclaw-gateway -> active
ss -> 12123 仅 127.0.0.1 和 ::1；8765 仅 127.0.0.1
https://dash.maxnow.cn/ -> 未登录 302 到 /login
https://dash.maxnow.cn/data/dashboard.json -> 未登录 401
新建 OpenClaw session file -> 0600
噗噗 dedicated session -> 正常回复，不向微信真实通道投递测试消息
```

### 闻道 Session 持续生命周期实验（始于 2026-07-26）

Owner 已批准在 MaxNow 服务器上验证闻道 `PHPSESSID` 在持续活动下的最长寿命。该实验只读访问课程表，不具备预约、候补、取消或转课能力：

以下为已结束的 v7 历史记录，活动单元见本文件顶部的 v8 恢复记录。v7 沿用 2026-07-27 取得的 v6 会话，寿命与 v3-v5、v8 分别计算：

```text
historical unit -> maxnow-wenda-session-lifetime-20260728-v7.service（failed / identity expired on 2026-11-13）
credential -> /etc/credstore.encrypted/maxnow-wenda-session-v6.cred（root:root 0600 / host-bound）
probe -> /usr/local/lib/maxnow-wenda-session/probe_ballet_session.py（root:root 0555）
current private log -> /var/lib/maxnow-wenda-session-v7/server-lifetime-20260728-continuous-20min.jsonl（0600）
redacted snapshot -> /var/lib/maxnow-ballet-session-source/v7-continuous-20m.jsonl（root:maxnow-ballet-status 0640）
interval -> 1200 秒
credential-generation start -> 2026-07-27 00:26:55 Asia/Shanghai
v7 phase start -> 2026-07-28 20:23:14 Asia/Shanghai
scheduled end -> none
first v7 sample -> 2026-07-28 20:23:17 / HTTP 200 / authenticated / attempts=1
```

v7 首条样本没有观察到 `Set-Cookie` 或 Session 变化。这个结果只证明 20:23:17 时该会话仍有效；后续正常样本也只能扩展“持续活动下已确认有效”的证据，不能单独证明滑动过期、自动续期或空闲寿命。2026-07-27 12:01 起，该 Session 还执行过一次 Owner 批准的预约 / 上课记录只读同步，因此 12:01 后的证据只能称为“持续只读活动寿命”，不能再声称请求来源只有固定课程列表探针。2026-07-28 20:23 的交接先启动 v7 并确认首条 authenticated 样本及公开状态，再停止 v6；v6 的 132 个样本与 v7 按同一凭据代次连续统计。

上一代 v3-v5 已结束，保留为独立历史证据：

```text
previous terminal unit -> maxnow-wenda-session-lifetime-20260726-v5.service（failed / stopped_identity_expired）
probe -> /usr/local/lib/maxnow-wenda-session/probe_ballet_session.py（root:root 0555）
probe sha256 -> server CRLF bytes `75cf495f1abac3f5a9f2cedb73021a0905f384ad6d19f9cd7438342edc99ede4`；repository LF bytes `2a1451872515865a0edf7cfd79ecbd3399de1d806de8be4f0fb62f3f9a42c3b5`；换行归一化后内容一致
previous terminal log -> /var/lib/maxnow-wenda-session-v5/server-lifetime-20260726-2300-25min.jsonl（只读保留）
historical 10m log -> /var/lib/maxnow-wenda-session/server-lifetime-20260726-1906.jsonl（只读保留）
historical 20m log -> /var/lib/maxnow-wenda-session-v4/server-lifetime-20260726-1941-20min.jsonl（只读保留）
previous final interval -> 1500 秒
original start -> 2026-07-26 19:07:15 Asia/Shanghai
20m handoff -> 2026-07-26 19:41:46 Asia/Shanghai
25m handoff -> 2026-07-26 23:03:21 Asia/Shanghai
absolute end -> 2026-08-25 19:07:15 Asia/Shanghai
actual stop -> 2026-07-26 23:28:22 Asia/Shanghai（identity expired）
```

2026-07-26 19:41 将请求间隔从 600 秒调整为 1200 秒；23:03 再按 Owner 要求从 1200 秒调整为 1500 秒，请求频率降为每小时 2.4 次。v3 完成 4 次、v4 完成 11 次，v5 首次交接验证为第 16 个合并样本；截至 v5 首条，全部为 HTTP 200 / authenticated、`attempts=1`。23:28 的首个标准 25 分钟样本返回 HTTP 307 / expired，探针写入 `stopped_identity_expired` 后立即退出；最后认证仍为 23:03，已确认有效时长为 14,166 秒。三阶段累计 17 个样本，未观察到 `Set-Cookie`、Session 进程内变化、网络错误或重试。每次交接都先启动新 unit 并确认首条脱敏样本成功，才停止旧 unit。

v5 原本继承 30 天绝对截止时间，但身份失效优先触发了提前终止；不得把 2026-08-25 当成实际运行结束。v4 与 v5 的第一条即时请求都只算交接验证，23:28 才是 v5 的首个标准 25 分钟间隔证据。

安全边界：

- systemd 使用 `DynamicUser`、`ProtectSystem=strict`、`ProtectHome=yes`、`NoNewPrivileges` 和空 capability 集运行探针。
- v7 复用 v6 的 host-bound `LoadCredentialEncrypted` 文件，服务器没有持久化明文 Cookie；systemd 只在服务专属 `/run/credentials` 暂时解密，服务退出后自动清理。该凭据最初从本机受限快照经 SSH 标准输入直接转换；v4 / v5 的历史交接使用 `LoadCredential` 从上一运行中服务的凭据挂载读取，没有创建上传明文。
- 脚本只允许固定 URL `https://gm.wendaosoft.com/gm/weixin/classtable/simpleclass/54114/430`，拒绝 query、其他租户 / 课表、其他端口和写接口；凭据只接受单一 `PHPSESSID`，请求使用固定 Referer。
- 代码和 unit 均禁用代理；stdout 设为 `null`，避免脱敏 JSONL 再复制进 journald。日志不保存响应正文、Cookie 或 OAuth 信息，Session 指纹使用仅本次进程可比较的随机 HMAC；v3-v7 的 HMAC 密钥各自独立，禁止跨进程横向比较指纹值。
- 登录有效必须同时命中 `check_cardtypecourse` 与 `do_addbook` 两个课程页结构标记；普通 200、通用 JSON、OAuth / 登录页和无法判断的响应不会误报 authenticated。
- 任务收到身份失效即退出；连续 3 次未知 / 网络异常也会退出，避免页面变化或网络故障后无限请求。
- v7 使用 `WENDA_DURATION_SECONDS=0` 表示不设时间截止，systemd 的 `RuntimeMaxUSec=infinity`；“无限期”只移除计划结束时间，不覆盖上述安全停止条件。
- 这是 transient unit，没有 enable，也不会在服务器重启后自动恢复；因此不列入 Dash 云服务页的长期自动化清单。

`systemctl cat` 的 v7 去敏审计摘要如下。它是 transient unit，不能依赖 `restart` 自动恢复；若退出，先判断是否身份失效，再由 Owner 重新打开微信页面并建立新凭据代次：

```ini
[Service]
Type=simple
DynamicUser=yes
StateDirectory=maxnow-wenda-session-v7
StateDirectoryMode=0700
UMask=0077
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
CapabilityBoundingSet=
RestrictAddressFamilies=AF_UNIX AF_INET AF_INET6
Restart=no
StandardOutput=null
StandardError=journal
LoadCredentialEncrypted=wenda.json:/etc/credstore.encrypted/maxnow-wenda-session-v6.cred
Environment=WENDA_INTERVAL_SECONDS=1200 WENDA_DURATION_SECONDS=0
ExecStart=/usr/bin/python3 /usr/local/lib/maxnow-wenda-session/probe_ballet_session.py
```

最终只读状态检查，不要为了监控额外请求闻道，也不要直接 `tail` 原始 JSONL：

```bash
sudo systemctl show maxnow-wenda-session-lifetime-20260728-v7.service \
  -p ActiveState -p SubState -p MainPID -p Result -p ExecMainStatus
python3 -m json.tool /var/lib/maxnow-ballet-session-status/public/ballet-session.json
sudo systemctl cat maxnow-wenda-session-lifetime-20260728-v7.service
```

需要人工提前停止时：

```bash
sudo systemctl stop maxnow-wenda-session-lifetime-20260728-v7.service
sudo test ! -e /run/credentials/maxnow-wenda-session-lifetime-20260728-v7.service/wenda.json
```

停止进程和删除本地 / 服务器凭据只能终止后续使用，不能证明闻道服务端 Session 已被吊销；如果没有安全的官方 logout / revoke 接口，结论中必须保留这一残余有效窗口说明。v3-v5 是同一旧会话的连续阶段；v6-v7 是另一代会话的连续阶段，必须从 2026-07-27 00:26:55 重新计时。两代实验验证的都是“持续活动时的寿命”，不能外推静默闲置过期时间，也不能仅凭正常样本宣称已证明自动续期。

#### Cloud 页脱敏 Session 状态发布

Cloud 页使用独立 `dash/data/ballet-session.json` / `.js` 展示实验状态；芭蕾页只保留薄连接状态。不能把实验状态写进课程 `ballet.*`，否则会错误刷新课程 `dataAsOf`。状态发布器只读上述本机 JSONL 与当前 systemd state，不发出任何网络请求：

```text
service -> maxnow-ballet-session-status.service
timer -> maxnow-ballet-session-status.timer
schedule -> 启动 2 分钟后，之后每 5 分钟
live log exporter -> maxnow-ballet-session-log-export.service + .timer（root / 每 5 分钟 / 无网络）
config -> /etc/maxnow-ballet/session-experiment.json（root:maxnow-ballet-status 0640；不含凭据）
deployed script -> /usr/local/lib/maxnow-ballet-session-status/sync_ballet_session_status.py（root:root 0555）
runtime user -> maxnow-ballet-status（system / no-login / no capabilities）
runtime output -> /var/lib/maxnow-ballet-session-status/public/ballet-session.json + ballet-session.js
public URL -> authenticated nginx aliases /data/ballet-session.json + ballet-session.js
```

公开字段使用固定 allowlist：状态、实验 / 阶段起始、最近检查 / 最近认证 / 下次检查、可空计划截止、当前 20 分钟间隔、截至最后认证样本的已验证秒数、阶段 / 总样本数、是否观察到 Session 轮换 / `Set-Cookie`、最近 HTTP / 登录状态和受控错误。当前无限期阶段发布 `scheduledEndAt: null`，Cloud 卡不展示计划结束日期。禁止输出 Session 值或指纹、run ID、unit / 日志路径、URL、响应摘要 / 正文、凭据版本或会员信息。

状态发布 oneshot 不能以 root 运行，也不能直接执行 ubuntu / Git 可更新的仓库脚本。专用无登录用户只运行 root-owned `0555` 固定副本；unit 使用空 capability 集，并以 `InaccessiblePaths` 遮蔽 `/run/credentials` 与 `/etc/credstore.encrypted`。已结束阶段的日志继续以 root-owned 只读硬链接或快照保留证据。活动中的 v7 日志不能硬链接，因为探针会拒绝 link count 大于 1 的日志；root oneshot 每 5 分钟把已经脱敏的 JSONL 原子复制为 `root:maxnow-ballet-status 0640` 快照，发布器随后只读快照。转存 unit 固定读写路径、禁用网络，不能访问凭据；`/var/lib/private` 的 `0700` 边界保持不变。

安装与检查：

先创建只包含实验拓扑的受限配置。以下是 v7 的历史配置示例；当前 v8 只配置 `v8-continuous-20m`，`experimentStartedAt` 为新探针日志的首条 `start` 时间。每次换代都要重新设置起点：

```json
{
  "schemaVersion": 1,
  "experimentStartedAt": "2026-07-27T00:26:55+08:00",
  "scheduledEndAt": null,
  "currentPhase": "v7-continuous-20m",
  "phases": [
    {
      "key": "v6-20m",
      "unit": "maxnow-wenda-session-lifetime-20260727-v6.service",
      "log": "/var/lib/maxnow-ballet-session-source/v6-20m.jsonl",
      "intervalSeconds": 1200,
      "handoffValidationSamples": 0
    },
    {
      "key": "v7-continuous-20m",
      "unit": "maxnow-wenda-session-lifetime-20260728-v7.service",
      "log": "/var/lib/maxnow-ballet-session-source/v7-continuous-20m.jsonl",
      "intervalSeconds": 1200,
      "handoffValidationSamples": 1
    }
  ]
}
```

日志转存 unit 通过 drop-in 只读取 v8 的固定脱敏 JSONL，并使用临时文件和 `mv` 原子替换状态源。状态发布器读取转存文件。活动日志保留单一硬链接。常用检查：

```bash
sudo systemctl cat maxnow-ballet-session-log-export.service \
  maxnow-ballet-session-log-export.timer
sudo systemctl is-active maxnow-ballet-session-log-export.timer \
  maxnow-ballet-session-status.timer \
  maxnow-wenda-session-lifetime-20261114-v8.service
sudo systemctl start maxnow-ballet-session-log-export.service
sudo systemctl start maxnow-ballet-session-status.service
python3 -m json.tool /var/lib/maxnow-ballet-session-status/public/ballet-session.json
sudo test "$(stat -c '%U:%G %a' /var/lib/maxnow-ballet-session-source/v8-continuous-20m.jsonl)" \
  = "root:maxnow-ballet-status 640"
sudo test "$(stat -c '%U:%G %a' /etc/maxnow-ballet/session-experiment.json)" = "root:maxnow-ballet-status 640"
sudo test "$(stat -c '%U:%G %a' /var/lib/maxnow-ballet-session-status/public/ballet-session.json)" = "maxnow-ballet-status:maxnow-ballet-status 644"
sudo -u maxnow-ballet-status test ! -r /etc/credstore.encrypted/maxnow-ballet-wenda.cred
python3 scripts/check.py
```

两个 5 分钟任务只做本地脱敏日志转存和状态发布，不是 20 分钟闻道请求频率，也不是 Session 续期器。探针失效 / 延迟 / 中断后，页面冻结最后一次 `authenticated` 时长并显示安全原因。

### 芭蕾生产只读同步（仅周日 14:30 定时）

芭蕾页面与脱敏缓存已经部署。2026-10-11 起，生产业务定时只保留北京时间周日 14:30 rolling，错开 14:20 自动抢课窗口。每日五次、周日 20:00、月度 full、周简报收尾和抢课结束即时同步均停用。rolling timer 保持 enabled / active / waiting；full timer 必须 disabled / inactive，但 full service 保留供页面进入与手动刷新。长期 enable gate 为 root `0600`。

目标运行边界：

```text
service -> maxnow-ballet-sync.service
timer -> maxnow-ballet-sync.timer
schedule -> Asia/Shanghai 仅周日 14:30
monthly service -> maxnow-ballet-full-sync.service
monthly timer -> maxnow-ballet-full-sync.timer
monthly schedule -> disabled / inactive；full service 保留供页面 / 手动刷新
private state -> /var/lib/maxnow-ballet/
credential -> /etc/credstore.encrypted/maxnow-ballet-wenda.cred
credential version -> /etc/maxnow-ballet/credential-version
enable gate -> /etc/maxnow-ballet/enable-sync
frontend read model -> /var/www/maxnow-dashboard/dash/data/ballet.json + ballet.js
current state -> 代码 / page 已部署；已保留 2 条 Owner 手工软开课；enable gate 存在且三个只读 timer 为 enabled / active / waiting；课程卡同步支持使用中 / 已失效多卡，已失效卡缺少总次数时保留脱敏事实并继续同步
experiment status -> v7 每 20 分钟课程列表探针无限期运行；2026-07-27 12:01 曾执行一次额外预约 / 上课记录只读同步；本地 exporter / status timer 每 5 分钟转存并发布 ballet-session.*，不访问闻道
```

部署芭蕾相关代码时，`dash/data/ballet.json` 与 `dash/data/ballet.js` 是服务器权威运行时数据，不是可以随代码回退的普通仓库文件。任何 `git pull` / 部署前必须把这两个文件成对备份；禁止使用 `git restore dash/data`、`git checkout -- dash/data` 等宽泛命令清理整个数据目录。拉取完成后必须恢复这对文件，并同时核对 `records` 数量、`summary.classes`、`summary.hours`、`dataAsOf` 以及 JSON / JS wrapper 完全一致；任一项与部署前不一致即停止发布并从备份恢复。2026-08-23 19:33 曾因并行部署遗漏这一边界，把 19 节 / 23.5 小时的 18:26 权威快照覆盖成 4 节 / 5 小时的 7 月 30 日兜底数据；19 节快照随后已从 `/tmp/maxnow-data-brief-numbers-record-20260823-1916` 恢复，全仓检查通过。

同步器只允许已确认的闻道只读 GET 页面：

- 上课记录索引：`/gm/weixin/my/checkrecord/54114`
- 预约记录索引：`/gm/weixin/my/bookrecord/54114`
- 课程卡概览：`/gm/weixin/my/mycard/54114`
- 日期课表：`/gm/weixin/classtable/simpleclass/54114/430/YYYY-MM-DD`
- 从预约索引发现的同租户数字详情：`/gm/weixin/my/bookrecordone/54114/<digits>`

禁止 POST，禁止调用预约、取消、候补、转课、会员登录、课程卡详情或未知接口。日期课表路径必须严格匹配 ISO 日期。平时抓取本周 7 天；课表仍以周日 14:20 为发布边界，生产定时任务在 14:30 额外抓取下周 7 天，只有下周存在课程时才输出“本周日 + 下周”8 天。同步失败只更新安全状态，不清空最后成功的 records、summary、aggregates、预约、课程卡或课表快照。

生产凭据规则：

- `PHPSESSID` 只能以服务器 host-bound systemd 加密凭据保存，并由 `LoadCredentialEncrypted` 放入服务专属 `/run/credentials`；不得写入 Git、普通配置文件、环境变量、命令参数、日志、前端、备份或聊天。
- 创建或刷新凭据时，应从受控输入流直接交给 `systemd-creds encrypt --with-key=host`，写入临时文件后以 root `0600` 原子替换 `/etc/credstore.encrypted/maxnow-ballet-wenda.cred`。不要 `echo`、`cat`、打印或复制明文值，也不要把值留进 shell history。
- 只允许记录非敏感的 `credentialVersion`（例如加密文件版本 / 修改代次）；不得记录 Session 原文、可逆摘要或跨系统可关联指纹。
- Owner 刷新流程是：在电脑微信重新登录并打开闻道页面，使用本地受控提取流程取得新会话，再通过不回显的加密输入流更新服务器凭据。任何文档、日志和聊天只记录“凭据已更新”和安全版本，不记录值。

私有账本手工维护规则：

- `/var/lib/maxnow-ballet/*.json` 的生产写入身份固定为 `ubuntu:www-data`；私有账本和状态快照固定 `0600`。手工补录优先使用 `sudo -u ubuntu -g www-data` 运行仓库内归一化、校验和原子写入逻辑，禁止直接用 `sudo python3` 写完后只以 root 复验。
- `scripts/sync_ballet.py` 的原子写入会在 root 替换已有普通单链接文件时继承原 uid / gid，避免临时文件替换把属主改成 root；这只是防误操作兜底，不能替代写后检查。
- 每次手工维护完成后固定执行下面的属主、服务用户读取和 schema 校验。任一项失败就停止，不启动同步，也不能宣称维护完成：

```bash
sudo test "$(stat -c '%U:%G %a' /var/lib/maxnow-ballet/attendance-ledger.json)" = "ubuntu:www-data 600"
sudo -u ubuntu test -r /var/lib/maxnow-ballet/attendance-ledger.json
cd /var/www/maxnow-dashboard
sudo -u ubuntu python3 -B - <<'PY'
from pathlib import Path
from scripts import sync_ballet as ballet
ledger = ballet.safe_read_json(
    Path("/var/lib/maxnow-ballet/attendance-ledger.json"),
    ballet.empty_ledger(),
)
ballet.validate_ledger(ledger)
print("service-user-ledger-read=ok")
PY
```

- 最近一次同步失败时，先看 `systemctl show` 的 `Result / ExecMainStatus` 和脱敏 `ballet-sync.log`，再检查上述属主与服务用户读取。同步器必须保留最后成功课程数据，并尽力把安全错误状态发布到 `ballet.*`；芭蕾页顶部应显示红色“同步失败”，不能继续显示“已同步”。

2026-08-01 00:00 rolling 同步曾因 2026-07-30 手工补录通过 root 原子替换 `attendance-ledger.json`、留下 `root:root 0600` 而以 `parse_error / exit 4` 失败。00:39 将该文件恢复为 `ubuntu:www-data 0600`，以 `ubuntu` 完成 JSON 与 ledger 校验后，于 00:40 手动启动既有 rolling 只读同步；结果为 `success / exit 0`，`dataAsOf=2026-08-01T00:39:46+08:00`、4 条上课记录、3 条未来预约和 7 天课表，未提交预约、候补、取消或转课。后续代码补上 root 原子写属主继承、预检失败公开状态和页面“同步失败”标识。

2026-09-10 18:00 起 rolling 同步因闻道会员卡页新增一张已失效旧卡而连续失败；该卡仍显示名称、有效期和“卡内余”，但不再提供“总次数”，旧解析器因此报 `source_changed` 并保留 15:00 最后成功数据。2026-09-11 修复后，会员卡 read model 增加 `cardStatus=active|expired`；已失效卡允许 `totalClasses / usedClasses = null`，页面继续展示失效状态与最后剩余课次，使用中卡缺少完整次数仍失败关闭。部署验收必须运行一次既有 rolling 只读同步，确认两张卡均发布且不含卡号 / 源 ID / 原始响应。

2026-08-01 Owner 将 rolling 整体刷新日程调整为每天 09:00、12:00、15:00、18:00、22:00，并明确保留周日 14:30 抢课后刷新；每日 00:00 触发删除。月度 full、20 分钟 Session 探针和 14:20 自动抢课均不变。主分支 `6491a96` 通过 Git bundle 快进部署，备份位于 `/home/ubuntu/maxnow-deploy-backups/20260801-103950-ballet-refresh-schedule`，运行态 project meta / status 的部署 stash 为 `159313f124754113baa447215e0e1a44c7468590`。切换 timer 时虽然没有手动启动 service，但 `Persistent=true` 仍将当天已错过的 09:00 判定为待补跑，于 10:40:13 自动执行一次 rolling 只读同步，10:40:28 以 `success / exit 0` 结束并将 `dataAsOf` 更新为 10:40:13；没有提交预约、候补、取消或转课。后续下一次触发为 12:00，六个 `OnCalendar` 均正确。以后在白天调整 persistent timer 且不希望补跑时，必须先停止旧 timer，再更新 stamp、安装 unit、`daemon-reload` 并重新启动 timer；不能在旧 timer 仍 active 时只触碰 stamp。

2026-07-26 21:23 已在服务器内部把 v4 生命周期实验当前的临时 systemd credential 密封为上述 host-bound 加密凭据，并用只写临时输出的解密自检确认可用后立即删除临时明文；全过程没有把值输出、下载或写入仓库。加密文件为 root `0600`。本机没有完整 TPM 保护，systemd host key 位于服务器 root 管理的 `/var/lib/systemd/credential.secret`；因此它能防止普通文件读取和误入 Git / 日志，但拥有服务器 root 权限的人仍可解密，不能把它描述成硬件不可导出密钥。生产同步仍未发起任何请求。

2026-07-26 22:12 已部署主分支 `7a57225`（版本 `1.0.5.00`），安装四个生产 unit 模板并完成 `systemd-analyze verify`、Linux fixture tests、`scripts/check.py`、`nginx -t` 与前端 read model 脱敏校验。两个 timer 均为 `disabled / inactive`，两个 service 均为 `inactive`，enable gate 不存在；部署过程没有启动同步器，也没有向闻道增加请求。部署前服务器运行数据备份保留在 `/home/ubuntu/maxnow-deploy-backups/20260726-220836-before-ballet-module`，原有 runtime 数据已恢复。部署完成时 v4 实验仍为 active，权威日志更新时间在一个 20 分钟周期内。

2026-07-27 00:14 已部署主分支 `46f8dce`（版本 `1.0.5.03`）的脱敏 Session 状态发布器。`maxnow-ballet-session-status.timer` 为 `enabled / active / waiting`，oneshot 最近结果为 `success / 0`；它每 5 分钟只读本机日志，不访问闻道。三份已停止日志的 inode 固定为 `root:maxnow-ballet-status 0440`，通过 `/var/lib/maxnow-ballet-session-source` 的同 inode 硬链接供专用无登录账号读取，`/var/lib/private` 及三个原目录均保持 `0700`。公开 read model 校验为 `auth_required`、历史间隔 25 分钟、最后认证 23:03:21、最后检查 23:28:22、已确认 14,166 秒、三阶段样本 4 / 11 / 2；无 Session 值、指纹、内部路径或响应正文。`scripts/check.py`、`nginx -t`、源文件与安装副本比对、硬链接设备 / inode、权限和新鲜度均通过；未登录 `/`、`/data/ballet-session.json`、公开 Blog 分别返回 302 / 401 / 200。生产每日 / 月度 timer 继续 `disabled / inactive`，enable gate 不存在，部署未向闻道新增请求。部署备份保留在 `/home/ubuntu/maxnow-deploy-backups/20260727-001331-before-ballet-source-final`。

2026-07-27 00:26 Owner 建立新微信会话后，本机只在内存解密最新 `gm.wendaosoft.com` Cookie 并确认与旧会话不同；新凭据经 SSH 标准输入直接密封为 `/etc/credstore.encrypted/maxnow-wenda-session-v6.cred` 和新的生产 `/etc/credstore.encrypted/maxnow-ballet-wenda.cred`，均为 root `0600`，没有在服务器持久化明文。00:26:55 启动 v6 每 20 分钟 transient 探针，00:26:56 首条为 HTTP 200 / authenticated、`attempts=1`、无 `Set-Cookie` / Session 变化。新增 `maxnow-ballet-session-log-export.timer` 每 5 分钟原子转存活动脱敏日志，随后由非 root 状态发布器生成页面数据；00:29 公开状态为 `running`、间隔 20 分钟、样本 1、下一次 00:46:55。生产每日 / 月度 timer 及 enable gate 继续关闭。

2026-07-27 12:01 已部署主分支 `e5d10258` 的多节预约展示并完成 Owner 批准的首次真实 rolling 同步。部署前运行时数据和 Git 差异备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-bookings-tDzq1X`，服务器 Git remote 从失效的 `ssh.github.com:443` 切回与现有 `gh` 登录一致的 HTTPS。首次启动因非敏感凭据版本包含 `:` / `+` 在网络请求前安全退出；规范化为 `v6-20260727T002655-0800` 后成功，PHPSESSID 加密文件未改动。成功同步发出 7 个 allowlist GET，写入 1 条实际上课记录和 3 条未来正式预约；同步后 gate 已删除，两个生产 timer 仍为 disabled。服务器项目检查和状态发布器 oneshot 均通过。12:01 后的 v6 证据包含这组额外只读请求，不再属于“仅固定课程列表 GET”的纯实验阶段。

2026-07-27 14:23 已部署主分支 `6955c302`（版本 `1.0.5.07`）的“所有预约 + 整体上课统计”页面。部署前 Git 运行数据和 `/var/lib/maxnow-ballet` 私有账本备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-ballet-stats-TqpdiR`；服务器检查通过。随后使用仓库同步模块的本地归一化、校验与原子写入函数补入 Owner 明确提供的 2026-07-25 11:30–12:30 李俊软开课，未访问闻道、未读取 PHPSESSID、未创建 enable gate。手工记录使用 `manual` 稳定键，read model 当前为 2 节 / 150 分钟历史、3 条未来预约和 1 条手工记录；每日 / 月度 timer 继续 disabled，v6 20 分钟探针继续 active。内置浏览器通过临时 SSH loopback 读取服务器静态文件完成真实数据与 390px 几何验收，临时 HTTP 服务和隧道在验收后已停止。

2026-07-27 14:57 临时创建 enable gate 完成一次 Owner 要求的 rolling 只读复查，成功后立即删除 gate；每日 / 月度 timer 继续 disabled。复查缓存仍只有 3 条未来预约，随后用同一 host-bound 凭据在受限 transient unit 中各执行一次约课索引和排队详情 GET，只输出脱敏解析字段：索引实际包含 3 条“已预约”、1 条“排队中”和 1 条“已上课”，排队详情状态为“等候中, 排队序号 4”。根因是同步器只接受精确的“排队中 / 候补中”，已在 `1.0.5.08` 将“等候中”前缀归一为 `waitlist` 并补回归测试。诊断未输出记录 ID、响应正文或凭据，备份位于 `/home/ubuntu/maxnow-deploy-backups/20260727-booking-refresh-rN6L2e`。

2026-07-27 15:04 已部署主分支 `34209b91`（版本 `1.0.5.08`），部署前运行数据和芭蕾私有状态备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-waitlist-fix-mTtO1I`。服务器 12 项芭蕾同步测试和全仓检查通过；随后临时创建 enable gate 执行一次 rolling 只读同步并立即删除。最终 read model 为 2 节 / 150 分钟上课历史、3 条 `booked` 和 1 条 `waitlist`；同步服务 `success / 0`，每日 / 月度 timer 继续 disabled，v6 20 分钟实验仍 active。

2026-07-27 15:18 已部署主分支 `f8f96c83`（版本 `1.0.5.09`）的芭蕾紧凑页头：下一节预约移入页头右半区，原独占整行大卡删除。部署前页面与运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-ballet-header-L4WEU5`；服务器全仓检查通过，真实预约缓存继续保持 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled，v6 20 分钟实验仍 active。

2026-07-27 15:22 已部署主分支 `921769c4`（版本 `1.0.5.10`）的预约状态颜色与星期排版：`booked` 保持粉玫瑰色，`waitlist` 改为橙色，星期移到日期下方。部署前页面与运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-booking-status-colors-Z1pKnP`；服务器全仓检查通过，预约缓存仍为 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled，v6 20 分钟实验仍 active。

2026-07-27 15:27 已部署主分支 `83bb5aaf`（版本 `1.0.5.11`），将芭蕾标题和下一节预约修正为两个同级独立等宽 tab，不再内嵌。部署前页面与运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-ballet-sibling-tabs-wEvlvr`；服务器全仓检查通过，预约缓存仍为 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled，v6 20 分钟实验仍 active。

2026-07-27 15:44 已部署主分支 `04d6413`（版本 `1.0.5.12`），将右侧下一节预约 tab 的标题和课程内容组整体居中，状态 pill 保持右上角。部署前运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/ballet-center-sHXx74sc`；服务器全仓检查通过，预约缓存仍为 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled。

2026-07-27 16:24 已部署主分支 `df6fa7e`（版本 `1.0.5.13`），撤销下一节预约的固定宽度居中，改为日期 / 弹性课程信息 / 状态三段式自适应布局，并在 `1200px` 以下提前堆叠顶部两个 tab。部署前运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/ballet-adaptive-z5IQdSnY`；服务器全仓检查通过，预约缓存仍为 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled。

2026-07-27 16:38 已部署主分支 `1724fb7`（版本 `1.0.5.14`），移除共享 hover 规则强制覆盖的纯白背景，使各详情页卡片在上浮、加强边框和阴影时继续保留原有白底或轻主题渐变。部署前运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/card-hover-3q1eOwVm`；服务器全仓检查通过，预约缓存仍为 3 条 `booked` + 1 条 `waitlist`。本次部署未访问闻道、未创建 enable gate；每日 / 月度 timer 继续 disabled。

身份与错误处理：

- `AUTH_REQUIRED`、`WX_OAUTH_REQUIRED`、`MEMBER_LOGIN_REQUIRED` 立即停止本轮和后续自动重试，保留旧缓存并将 read model 标记为需要重新登录。
- 在 `credentialVersion` 变化前，timer 即使再次触发也只更新或保留阻断状态，不向闻道发起请求，避免失效凭据反复打站点。
- 页面只显示脱敏原因、最近尝试时间、最后成功时间和“请在电脑微信重新登录并刷新凭据”；不得显示 Cookie、Session 指纹、手机号、会员标识、原始响应或内部凭据路径。
- 网络抖动可以有限重试；页面结构变化、解析歧义或无法确认身份状态时 fail closed，并保留最后成功缓存。

新凭据就绪后的启用顺序：

1. 先按本节规则写入新的 host-bound 加密凭据，不复用实验 unit 的临时 `/run/credentials` 路径；若重建生命周期探针，按 Owner 最新要求使用 1200 秒（20 分钟），不要改写已结束 v5 的 1500 秒历史配置或日志。
2. 用本地脱敏样本完成 parser / 去重测试；首次真实同步只允许已确认的 GET 路径。
3. 检查私有账本 `0600`、read model 无敏感字段、重复同步不增加历史数量、失败时旧缓存仍在。
4. 创建 root 管理的 `/etc/maxnow-ballet/enable-sync` 后，仅启用 `maxnow-ballet-sync.timer`，确认唯一 OnCalendar 为周日 14:30；`maxnow-ballet-full-sync.timer` 必须 disabled / inactive，但 full service 保留用于页面进入与手动刷新。不要把测试性即时请求算作定时任务证据。
5. 更新 Cloud 页自动化清单和系统状态来源，并在 `UPDATE_LOG.md` 记录真实启用时间与脱敏结果。

#### 芭蕾对话式实时查询

Owner 在对话中询问芭蕾课表、预约 / 候补、上课记录、老师、余位或课程卡时，使用独立实时查询入口，不读取 `dash/data/ballet.*`、`/var/lib/maxnow-ballet`、浏览器缓存或旧对话结果：

```bash
cd /var/www/maxnow-dashboard
scripts/run_ballet_live_query.sh timetable --from-date 2026-07-28 --through-date 2026-08-03
scripts/run_ballet_live_query.sh bookings
scripts/run_ballet_live_query.sh attendance --from-date 2026-07-01 --through-date 2026-07-31
scripts/run_ballet_live_query.sh membership
```

从 Owner 电脑调用时先使用 `ssh maxnow`，再在仓库根目录运行同一入口。成功结果必须同时包含 `source: wenda-live`、`status: success`、`live: true` 和当前 `fetchedAt`；任何失败都明确表示本次没有实时数据，禁止回退缓存。

运行器为每次查询创建 `--collect` 临时 systemd unit，通过 `LoadCredentialEncrypted` 把 `/etc/credstore.encrypted/maxnow-ballet-wenda.cred` 解密到 unit 专属 `%d` 目录。unit 使用 `DynamicUser`、`ProtectSystem=strict`、`ProtectHome=yes`、`NoNewPrivileges`、空 capability 集和 120 秒运行上限；命令结束后 unit 与解密凭据目录一并清理。查询脚本不接受输出文件或状态目录，不读取 / 写入 Dashboard 缓存和私有账本。

实时入口只允许四种 scope、ISO 日期、既有 GET allowlist，以及上课历史页面声明的固定分页 POST；课表单次最多 14 天，预约 / 上课明细最多 200 条。分页摘要没有详情 ID，查询日期范围包含这类记录时必须失败关闭，不读取 Dashboard 私有账本补齐。输出不得包含源记录 ID、会员标识、原始 HTML、Cookie、响应正文、凭据路径、unit 名称或内部日志。不要直接解密、打印、复制或散列 PHPSESSID。

#### 芭蕾对话式显式预约

只在 Owner 当前请求中明确要求预约精确课程时使用。输入最多 10 节，每节必须同时给出日期、开始 / 结束时间、课程名、老师和教室。先以 `confirm:false` 做实时统一预检；全部目标为 `ready` 或 `already_booked` 且 `mutationAttempts=0` 后，再将同一份输入仅改为 `confirm:true` 执行：

```bash
cd /var/www/maxnow-dashboard
printf '%s' '{"courses":[{"date":"2026-08-20","startTime":"19:00","endTime":"20:00","courseName":"示例课程","teacher":"示例老师","venue":"示例教室"}],"confirm":false}' \
  | scripts/run_ballet_booking.sh dry-run

printf '%s' '{"courses":[{"date":"2026-08-20","startTime":"19:00","endTime":"20:00","courseName":"示例课程","teacher":"示例老师","venue":"示例教室"}],"confirm":true}' \
  | scripts/run_ballet_booking.sh execute
```

runner 使用与实时查询相同的 host-bound 加密凭据和 hardened transient systemd unit。dry-run 可调用闻道固定的课程卡资格与规则检查 POST，但不会调用 `do_addbook`。execute 在统一预检通过后按输入顺序逐节重检并提交，每节最多一次 `do_addbook`，随后从实时预约记录验证；任何身份失效、规则变化或未知结果都会停止后续课程，未知结果禁止重试。脚本不支持取消、转课、支付、登录、候补写入或任意 POST，也不把多课预约伪装成可回滚事务。

成功后运行 `scripts/run_ballet_live_query.sh bookings` 做独立实时复核，并启动一次 `maxnow-ballet-sync.service` 刷新页面脱敏预约快照。不得在命令、日志或记录中保存 PHPSESSID、卡片 / 会员 / 课程源 ID、原始响应或真实执行参数。

2026-07-28 16:44 已部署主分支 `5389624`（版本 `1.0.6.00`）的芭蕾对话式显式预约。部署前公开运行数据与 root-only 芭蕾私有状态备份在 `/home/ubuntu/maxnow-deploy-backups/20260728-1643-ballet-booking`；拉取后恢复服务器运行数据，并保留新版本 `project-meta.*` / `project-status.*`。首次真实单课提交只产生一次 mutation，脚本内验证和独立实时预约查询均为 `booked`；最终代码再次 dry-run 返回 `already_booked` 且 `mutationAttempts=0`。生产 rolling service 随后成功刷新页面脱敏预约快照，目标记录为 `booked`、`dataAsOf=2026-07-28T16:43:38+08:00`。服务器全仓检查与 `nginx -t` 通过，Dash 匿名访问 `302`、Blog `200`。

#### 芭蕾对话式显式取消

只在 Owner 当前请求中明确要求取消一节精确活动预约时使用。先运行实时预约查询并以其日期、开始 / 结束时间、课程名、老师和教室作为输入；第一版一次只接受一节。必须先以 `confirm:false` dry-run，结果为 `ready`、`mutationAttempts=0` 后，才可将同一份输入仅改为 `confirm:true` execute：

```bash
cd /var/www/maxnow-dashboard
scripts/run_ballet_live_query.sh bookings

printf '%s' '{"course":{"date":"2026-08-20","startTime":"19:00","endTime":"20:00","courseName":"示例课程","teacher":"示例老师","venue":"示例教室"},"confirm":false}' \
  | scripts/run_ballet_cancellation.sh dry-run

printf '%s' '{"course":{"date":"2026-08-20","startTime":"19:00","endTime":"20:00","courseName":"示例课程","teacher":"示例老师","venue":"示例教室"},"confirm":true}' \
  | scripts/run_ballet_cancellation.sh execute
```

runner 使用服务器 host-bound 加密 Session 和 hardened transient systemd unit。它从当前活动预约详情中唯一匹配目标，要求页面存在唯一 `.cancelbook` 控件，并验证官方脚本仍使用 `check_cancelrules/{storeId}/{bookingRecordId}` 非变更 POST、`do_cancel/{storeId}` 单次 mutation 和 `bookid` 字段；路径、方法、字段或控件变化时以 `source_changed` fail closed。dry-run 会调用官方规则检查，但不会调用 `do_cancel`。

execute 在 mutation 前重新读取同一预约并再次检查规则；每次最多一次 `do_cancel`，随后重新查询活动预约，只有目标消失才报告 `cancelled`。mutation 后网络或响应未知时仍先做实时复核；目标仍存在或复核失败就返回 `unknown_result`，不得重试。脚本不支持批量、定时或自动取消，也不支持转课、支付、登录或任意 POST；输出不得包含预约记录 ID、Cookie、原始 HTML、响应正文、凭据路径或真实内部 URL。

成功后再次运行 `scripts/run_ballet_live_query.sh bookings` 做独立实时复核，再启动一次 `maxnow-ballet-sync.service` 刷新页面脱敏预约快照。仅做开发 / 部署验收时不得使用 execute；优先对不存在的合成目标运行生产 dry-run，并确认 `mutationAttempts=0`。

#### 芭蕾周日自动抢课 Fast Path

2026-11-15 跳过当天约课批次。安装的 Fast Path timer 三条日历分别覆盖 2026 年 11 月 22 日起的周日、2026 年 12 月的周日及 2027 年起的所有周日。用 `TZ=Asia/Shanghai systemctl list-timers maxnow-ballet-booking-fast.timer` 验证下次预热为 11 月 22 日 14:19:35，14:20 开始约课。日历自动恢复每周执行，无需手工恢复。部署时用无网络 `preview --now 2026-11-15T14:20:01+08:00` 和私有状态副本发布 11 月 22 日的计划。周日 14:30 只读同步照常。

Owner 已单独批准长期周规则在北京时间每周日 14:20 无人值守预约。关键路径不经过 Codex、Skill、OpenClaw 或 SSH：

```text
service -> maxnow-ballet-booking-fast.service
timer -> maxnow-ballet-booking-fast.timer
post-run refresh -> 周日 14:30 timer；OnSuccess / OnFailure 钩子已移除
arm -> Sunday 14:19:35 Asia/Shanghai
submit -> script waits until 14:20:00 Asia/Shanghai
enable gate -> /etc/maxnow-ballet/enable-fast-booking
config -> /var/www/maxnow-dashboard/config/ballet-booking-fast.json
private state -> /var/lib/maxnow-ballet-booking-fast/state.json（root 0600）
public state -> /var/lib/maxnow-ballet-booking-fast-public/ballet-booking-fast.json + .js
public URL -> authenticated no-store aliases /data/ballet-booking-fast.json + .js
credential -> /etc/credstore.encrypted/maxnow-ballet-wenda.cred
```

首轮读取及三次常规刷新全部成功且周二至周六始终无课程时，同一进程等到北京时间 14:21 再读取五个日期一次（最多两路 GET）。补查进入已有提交路径，继续由同一把实例锁和 600 秒服务超时约束，无需修改 timer 或重启服务。用合成数据运行 `python3 -B -m unittest discover -s scripts -p test_book_ballet_fast.py` 验收；实际定时执行后可在脱敏结果 `timings.lateDiscoveryRetryAt` 观察补查开始时间。

放课后扫描周二至周六课表。周二至周五只处理 18:40（含）后开始的课，周六只处理结束时间严格早于 19:10 的课，19:10 整结束也排除。课程范围为所有标准芭蕾 L1.5、标准芭蕾 L2，以及课程名归一化后严格等于“软开”或“软开课”的课程。周一、周日、软开专项、软开-胯和其他近似名称均排除。按周二至周六逐日处理，每天依次为 L2 → 软开 / 软开课 → L1.5。所有日期不区分老师，同一天同课型按开始时间排序。同名同时段先在大教室中唯一匹配，大教室为 0 节时再在小教室中唯一匹配。

周六门槛变更随版本 `1.0.12.08` 发布。部署后用私有状态副本运行无网络 `preview`，更新公开 JSON / JS，核对三张周六目标都显示“19:10 前结束”且真实抢课历史保留。使用原有周日定时任务。

服务在 14:19:35 先用当前日期课表做一次只读会话预热；14:20 后最多 3 路并发读取周二至周六 5 个日期页。第一轮只让已发现的周二 L2 提前进入串行处理，同时后台在放课后第 2 / 6 / 10 秒以最多 2 路 GET 刷新全部日期；每个日期保留目标数不减少的最新页面，其余目标等待发现窗口结束，再按稳定快照依优先级处理。课程卡资格和闻道规则由最多 2 个 worker 提前预检，完成超过 15 秒则在提交前重新预检。HTTPS 连接池最多保留 3 条 keep-alive 连接，整次服务上限 600 秒，以容纳五天动态规则可能发现的多节课程。真实 `do_addbook` 始终严格串行，任意时刻最多一个预约 / 候补 mutation；读取、发现和预检只在安全的只读路径并行。匹配字段为日期、实际课程名、课型 / 等级和起止时间；老师不参与 occurrence 幂等键、候选筛选或提交排序，空白老师也不默认归为李俊。所有日期同名同时段先限定大教室并要求恰好一节，大教室为 0 节时再限定小教室并要求恰好一节。优先层出现多节时仍失败关闭，不猜测提交。`available` 执行预约；`queue_available` 只有在仓库配置显式设置 `allowWaitlist=true` 时执行候补；已预约或已排队不重复提交。网络波动、课程卡尚未开放、规则短暂未就绪或 mutation 明确返回 `NOTOPEN` 时，首次失败后最多重试 3 次，间隔为 80 / 160 / 320ms；明确已满、已停止、无卡或不可约时直接进入下一节。

每节是独立失败域：一节失败或 mutation 结果未知都继续后续目标。未知 mutation 可能已经被闻道接受，因此本节绝不重复 POST；全部课程提交后先统一查询实时预约记录，仍未命中的未知目标再按提交后第 0.8 / 2 / 4 秒进行限定目标日期的只读复核。若查到则按 `bookingStatus=booked` 或 `waitlist` 回填，并发布正整数候补位次与 `verificationAttempts`；始终未查到才保留“结果待确认”。只有 `auth_required`、配置错误或页面结构变化等全局问题才停止后续课程。fast path 单请求超时为 5 秒，避免一次网络故障长期占住后续高优先级目标。

历史联动（2026-10-11 已停用）：Fast Path 单元进入成功或失败终态后，systemd 分别通过 `OnSuccess=maxnow-ballet-sync.service` / `OnFailure=maxnow-ballet-sync.service` 立即排队一次既有 rolling 同步。该同步保持业务只读：除既有 GET allowlist 外，只允许闻道上课记录页面自身声明的固定 `newcheckrecord/{storeId}/{offset}` 与预约记录页面声明的固定 `newbookrecord/{storeId}/{offset}` 分页 POST；两个 POST 都只加载列表分页，不执行预约、候补、取消或转课。同步、实时查询和 Fast Path 复核共用活动预约分页读取器，校验总数、`customerid` 与路径 contract，按已加载条数翻页、跨页合并去重后才读取活动详情。同步负责刷新 `dash/data/ballet.*` 中的预约、候补、上课记录、课程卡与课表；它在真实 mutation 与统一核验之后运行，不占用 14:20 关键路径，也不改变 Fast Path 单元自身的 Result。若 rolling 同步已经运行，systemd 合并 start job，不并发启动第二个实例。部署验收不得手动启动 Fast Path；可用 `systemd-analyze verify` 和 unit 属性检查完成钩子，只有实际定时执行后才验收自动联动。

私有 occurrence 哈希和 `terminalOutcomes` 只用于避免同一周目标重复提交并区分预约 / 候补结果；公开状态不得包含 course / class table / customer / card ID、PHPSESSID、响应正文、凭据路径、unit 名或日志路径。累计预约数与累计候补数分开记录，以闻道明确成功号或统一核验结果为准；统一核验不可用时页面显示“已提交，待核验”，不能重试。公开逐课结果可记录预约 / 候补状态、候补位次、尝试次数和脱敏耗时，不能保存请求 URL、源 ID 或响应正文。

安装与首次启用：

```bash
cd /var/www/maxnow-dashboard
sudo install -m 0644 server/maxnow-ballet-booking-fast.service \
  /etc/systemd/system/maxnow-ballet-booking-fast.service
sudo install -m 0644 server/maxnow-ballet-booking-fast.timer \
  /etc/systemd/system/maxnow-ballet-booking-fast.timer
sudo install -d -m 0700 /var/lib/maxnow-ballet-booking-fast
sudo install -d -m 0750 -o root -g www-data \
  /var/lib/maxnow-ballet-booking-fast-public
sudo touch /etc/maxnow-ballet/enable-fast-booking
sudo chown root:root /etc/maxnow-ballet/enable-fast-booking
sudo chmod 0600 /etc/maxnow-ballet/enable-fast-booking
sudo systemctl daemon-reload
sudo systemd-analyze verify \
  /etc/systemd/system/maxnow-ballet-booking-fast.service \
  /etc/systemd/system/maxnow-ballet-booking-fast.timer
sudo -u root -g www-data /usr/bin/python3 -B \
  scripts/book_ballet_fast.py preview
sudo systemctl enable --now maxnow-ballet-booking-fast.timer
```

`preview` 只计算下次日期并发布安全计划，不加载凭据、不访问闻道、不增加运行 / 成功计数。不要为验收手动运行 `execute`，也不要手动 `systemctl start maxnow-ballet-booking-fast.service`；真实 mutation 只由周日 timer 在时间窗内触发。自动化状态可用无网络 runner 查询：

```bash
scripts/run_ballet_booking_fast.sh status
sudo systemctl is-enabled maxnow-ballet-booking-fast.timer
sudo systemctl is-active maxnow-ballet-booking-fast.timer
sudo systemctl list-timers maxnow-ballet-booking-fast.timer --all --no-pager
sudo systemctl show maxnow-ballet-booking-fast.timer \
  -p NextElapseUSecRealtime -p LastTriggerUSec
sudo stat -c '%U:%G %a %n' \
  /var/lib/maxnow-ballet-booking-fast/state.json \
  /var/lib/maxnow-ballet-booking-fast-public/ballet-booking-fast.json
```

如果 Owner 要修改目标或顺序，先改仓库配置与 Skill，补 fixture 测试和页面 fallback，部署后运行 `preview` 刷新状态；不得直接在服务器热改 JSON。运行结果的 `timings` 会按课表、课程卡、规则、mutation 和最终核验给出脱敏分段耗时，用于判断慢在源站还是本地排队，不保存 URL、ID 或响应正文。暂停自动抢课时删除 enable gate 并 disable timer，不删除私有幂等账本：

```bash
sudo systemctl disable --now maxnow-ballet-booking-fast.timer
sudo rm /etc/maxnow-ballet/enable-fast-booking
```

2026-07-28 17:20 已部署主分支 `b51295a`（版本 `1.0.7.00`）的周日自动抢课 Fast Path。公开运行数据、root-only 芭蕾私有状态和原 nginx auth location 备份在 `/home/ubuntu/maxnow-deploy-backups/20260728-1720-ballet-fast-path`，运行数据拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。新 enable gate 为 `root:root 0600`，私有目录为 `root:root 0700`，公开 JSON 为 `root:www-data 0640`；nginx worker 可读，匿名 `/data/ballet-booking-fast.json` 返回 `401`。`preview` 发布的下一次计划为 2026-08-02 14:20，三项目标日期为 8 月 8 日周六、8 月 7 日周五、8 月 4 日周二，累计运行 / 成功均为 0。随后 isolated live dry-run 只发出 3 个目标日期课表 GET，因下周课尚未发布均为 `course_not_unique`，`mutationAttempts=0`。timer 已 `enabled / active`，首次触发为 2026-08-02 14:19:35；service 保持 `inactive`、`LastTriggerUSec` 为空，部署和验收未调用 `do_addbook`。服务器全仓检查、unit verify 和 `nginx -t` 通过。

2026-07-28 17:33 已部署主分支 `b95a5a13`（版本 `1.0.7.01`）的逐课独立与安全重试。部署备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-173317-ballet-fast-retry`，服务器运行数据、私有幂等状态和公开状态在拉取前均已备份，运行数据随后原样恢复并刷新 `project-meta.*` / `project-status.*`。本机与服务器 13 项预约测试、全仓检查、unit verify 和 `nginx -t` 均通过；匿名状态接口保持 `401`。生产时区为 `Asia/Shanghai`、NTP 已同步，timer 为 `enabled / active`，精度 `1s`，下次 2026-08-02 14:19:35 启动，service 保持 `inactive / success` 且从未真实触发。隔离 live dry-run 在下周课程尚未发布时让三项目标各完成首次匹配与 3 次重试，共 12 个实时 GET、`mutationAttempts=0`，逐课耗时 4.138 / 4.576 / 5.374 秒，关键路径总耗时 14.087 秒；没有调用 `do_addbook`，累计运行和累计成功仍为 0。

2026-07-28 19:18 已部署主分支 `20e212ba`（版本 `1.0.7.03`）的芭蕾信息架构收敛。芭蕾页顺序调整为下一节 / 本周训练、课程计划、周课表、训练记录和课程卡；自动抢课运维与 Session 实验详情移入 Cloud。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-ia-cdeZmE`，拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。本机浏览器验证无横向溢出，顶部双卡同顶同底等高，少于 5 节时趋势正确收起；服务器全仓检查和 `nginx -t` 通过。自动抢课 timer 保持 `active`，下次触发仍为 2026-08-02 14:19:35；本次只部署静态页面，没有访问闻道或触发预约。

2026-07-28 已部署主分支 `feb15738`（版本 `1.0.7.04`）的 Cloud 芭蕾运维卡布局调整。“芭蕾自动抢课”与“芭蕾 Session 实验”在宽桌面左右各占半宽，Session 展开后仍留在右半列；`1320px` 以下继续单列。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-cloud-session-card-zjyuog`，拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。本地浏览器在 1920px 下验证两卡各宽约 782px、同顶同底等高且无横向溢出，1280px 下正常退回单列；服务器全仓检查与 `nginx -t` 通过。自动抢课 timer 保持 `active`，下次触发仍为 2026-08-02 14:19:35；本次只部署静态样式，没有访问闻道或触发预约。

2026-07-28 已部署主分支 `e09a1526`（版本 `1.0.7.05`）的 Cloud 重复页头删除。内容区不再显示“Cloud Services / 云服务 / dash.maxnow.cn”标题卡，进入页面后直接展示“系统与托管”；专用样式与页面协议已同步清理。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-remove-cloud-head-Kbth2T`，拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。本地 1920px / 1280px 验证首卡直接顶上、无横向溢出；服务器全仓检查与 `nginx -t` 通过。自动抢课 timer 保持 `active`，下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `d37f60c7`（版本 `1.0.7.06`）的 Cloud Session 默认展开修复。芭蕾 Session 实验首次进入页面即显示有效时长、检查时间、间隔和状态，同时保留手动收起能力。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-open-session-default-e4vKal`，拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。Codex 内置浏览器验证默认 `open`、详情可见、手动收起后卡片正常缩短且无横向溢出；服务器全仓检查与 `nginx -t` 通过。自动抢课 timer 保持 `active`，下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `7761ba91`（版本 `1.0.7.07`）的预约教室展示。芭蕾“下一节”和“所有预约”现在按“时间 · 老师 · 教室”显示闻道同步的 `venue`，缺失时不猜测。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-booking-venue-cBLvuv`，拉取后原样恢复并重新生成 `project-meta.*` / `project-status.*`。Codex 内置浏览器验证当前预约同时正确显示“大教室”和“小教室”，且无横向溢出；服务器全仓检查与 `nginx -t` 通过。自动抢课 timer 保持 `active`，下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `4deb08e6`（版本 `1.0.7.08`）的芭蕾顶部概览调整。独立“下一节”面板已删除，顶部改为等宽“本周训练 / 课程卡”，课程卡使用适配半宽的纵向布局；预约列表首行改为唯一的“最近一节”高亮入口。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-week-card-M75b0h`，拉取后恢复除项目元信息外的运行数据并重新生成 `project-meta.*` / `project-status.*`。Codex 内置浏览器在 1280px 下确认两卡同顶、同底、等宽且无横向溢出，4 条预约中只有首条带高亮；服务器全仓检查和 `nginx -t` 通过。自动抢课、每日同步和月度同步 timer 均保持 `active`，自动抢课下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `25bdd77c`（版本 `1.0.7.09`）的紧凑状态课表。课表移到芭蕾页最底部，桌面内容区限制为约 `58vh` 并固定日期行 / 时间列，移动端逐日列表同样限高；普通课程按课型使用不同颜色描边，已预约 / 已上完 / 排队中分别使用粉玫瑰 / 绿色 / 橙色实心卡。服务器运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-timetable-compact-9CaUYS`，拉取后恢复除项目元信息外的运行数据并重新生成 `project-meta.*` / `project-status.*`。Codex 内置浏览器使用服务器现有 7 天 55 节脱敏课表验证：1280 × 720 下内部课表高约 403px、整卡约 555px且页面无横向溢出；临时合成的已上完记录正确显示绿色实心卡。服务器全仓检查和 `nginx -t` 通过，三个芭蕾 timer 均保持 `active`，自动抢课下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `c5a79be0`（版本 `1.0.7.10`）的 Session 无限期运行。运行态配置与安装脚本备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-session-indefinite-oouvxQ`，静态部署运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-session-indefinite-deploy-Ajs04y`。v7 于 20:23:14 启动并在 20:23:17 完成首轮 HTTP 200 / authenticated 验证，公开状态确认 `scheduledEndAt=null`、20 分钟间隔和累计 133 个样本后才停止 v6；v7 当前 `active / running`、`RuntimeMaxUSec=infinity`，v6 为 `inactive / dead`。Cloud 卡已删除计划结束信息，Codex 内置浏览器确认对应 DOM 节点为 0、无残留文案和横向溢出。服务器全仓检查、`nginx -t`、安装副本比对和六个芭蕾相关 timer / unit 状态均通过；未登录 Dash / Session 数据仍为 `302 / 401`。交接只执行了 v7 首轮只读课程列表 GET，没有提交预约、候补、取消或转课。

2026-07-28 已部署主分支 `cdb0fdb`（版本 `1.0.7.11`）的三分之二屏宽课表适配，其中页面改动提交为 `a554311`。部署通过本地 Git bundle 将服务器从 `7658219` 快进，部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-220641-ballet-compact-width`；恢复服务器权威运行数据后重新生成 `project-meta.*` 并合并 `token-usage.*`。服务器全仓检查与 `nginx -t` 通过，未登录 Dash / 芭蕾数据 / Blog 分别保持 `302 / 401 / 200`；自动抢课、每日同步、月度同步、Session 状态和活动日志转存五个 timer 均为 `active`，自动抢课下次触发仍为 2026-08-02 14:19:35。本次只部署静态样式和文档，没有访问闻道或触发预约。

2026-07-28 已部署功能提交 `af2e78a`（版本 `1.0.7.12`），将 rolling 只读同步的周日额外触发从 14:20 调整到 14:30，与自动抢课关键窗口错开。部署前运行数据和原 timer 备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-222003-ballet-sync-1430`；恢复服务器权威运行数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。安装副本与仓库 unit 一致，`systemd-analyze` 确认下一次周日只读触发为 2026-08-02 14:30；自动抢课仍于 14:19:35 启动并在 14:20:00 提交。两个 service 均保持 `inactive / dead`，只读 timer 的 `LastTriggerUSec` 仍为 2026-07-28 00:17:01，自动抢课 `LastTriggerUSec` 仍为空，说明部署没有触发同步或预约。服务器全仓检查、unit verify 与 `nginx -t` 通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`；本次未访问闻道。

2026-07-28 已部署主分支 `622502f`（版本 `1.0.7.13`）的课表宽度与重叠修正。`1501px` 以上课表卡占同级全宽卡的 `66.67%`，`1365px` / `1280px` 保持全宽且 7 天无内部横向滚动，`860px` / `390px` 切换逐日列表且无整页溢出；同日同开始时间课程双列同顶并排，滚动 420px 后 sticky 日期栏仍完整且不露出上方课程内容。浏览器验收使用服务器现有 7 天 55 节脱敏 read model，只读复制到本地临时测试服务，没有访问闻道。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-224747-ballet-timetable-layout`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。本地 46 项芭蕾测试、完整检查、服务器全仓检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，自动抢课下次触发仍为 2026-08-02 14:19:35。

2026-07-28 已部署主分支 `f3bcb0d`（版本 `1.0.7.14`）的全宽转置周课表。桌面课表改为横轴开始时间、纵轴星期日期，卡片恢复内容区全宽；同一星期同一开始时间的多节课程按整列扩宽后双列并排，时间表头、格子和课程卡保持严格对齐。浏览器使用服务器现有 7 天 55 节脱敏 read model 验证：`2048px` / `1365px` / `1280px` 均为全宽桌面课表且整页无横向溢出，时间列只在面板内部滚动；`860px` / `390px` 保持逐日列表，sticky 时间表头与星期首列滚动后位置不变。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-2343-ballet-timetable-transpose`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。本地 46 项芭蕾测试、完整检查、服务器全仓检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 均为 `active`，自动抢课下次触发仍为 2026-08-02 14:19:35；本次没有访问闻道或触发预约。

2026-07-28 已部署主分支 `8794a99`（版本 `1.0.7.15`）的一小时时段周课表。桌面横轴按 `xx:00–xx:00` 固定一小时分列，课程按开始时间归入对应小时，同一天同一小时内的课程上下排列；整周没有课程开始的连续小时合并为一个窄斜纹跳过列，当前 7 天 55 节脱敏课表生成 10 个正常小时列以及 `13:00–14:00`、`16:00–17:00` 两个跳过列。Codex 内置浏览器确认 `2048px` 全部小时列一次显示且无内部横向滚动，`1365px` / `1280px` 只在课表面板内部滚动，`860px` / `390px` 保持逐日列表；同小时两张课程卡同宽上下排列，sticky 时间表头与星期首列滚动后保持固定。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260728-2356-ballet-hourly-gap`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。本地 46 项芭蕾测试、完整检查、服务器全仓检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 均为 `active`，自动抢课下次触发仍为 2026-08-02 14:19:35；部署前确认 rolling / full / 自动抢课 service 均为 `inactive`，本次没有访问闻道或触发预约。

2026-07-29 已部署主分支 `2e8555a`（版本 `1.0.7.16`）的无内部滚动周课表。桌面课表取消固定高度、sticky 表头与面板内横纵滚动，全部一小时时段和 7 天课程按内容区宽度直接平铺，面板随内容自然增高；`1100px` 以下切换为同样无内部滚动的逐日列表。Codex 内置浏览器使用服务器现有 7 天 55 节脱敏 read model 验证：`2048px` / `1365px` / `1280px` / `1101px` 下课表 `clientWidth = scrollWidth`、`clientHeight = scrollHeight`，同小时课程保持上下排列，`1100px` / `860px` / `390px` 自然展开且整页无横向溢出，控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-001608-ballet-no-scroll`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。本地 61 项芭蕾测试、完整检查、服务器全仓检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`。五个芭蕾 timer 均为 `active`，rolling 的 `LastTriggerUSec` 在部署前后均为 2026-07-29 00:00:01，自动抢课 `LastTriggerUSec` 在部署前后均为空且下次仍为 2026-08-02 14:19:35；本次没有访问闻道或触发同步、预约。

2026-07-29 已部署主分支 `044efb1`（版本 `1.0.7.17`）的芭蕾顶部双卡宽度收敛。`1501px` 以上“本周训练 / 课程卡”进入三等分栅格前两格，每张各占内容区三分之一，`1101px–1500px` 继续各半，`1100px` 以下继续单列。Codex 内置浏览器使用服务器现有脱敏 read model 验证：`2048px` 内容区为 1701px、两卡各约 556px，`1600px` 内容区为 1280px、两卡各约 416px；两卡在宽桌面同顶、同底、等高，`1501px / 1500px / 1101px / 1100px / 390px` 断点均符合预期且无整页横向溢出，控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-002548-ballet-summary-thirds`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*` 并合并 `token-usage.*`。本地和服务器完整检查、`nginx -t` 均通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`；rolling 的 `LastTriggerUSec` 仍为 2026-07-29 00:00:01，自动抢课 `LastTriggerUSec` 仍为空且下次为 2026-08-02 14:19:35，本次没有访问闻道或触发同步、预约。

2026-07-29 已部署主分支 `78ab7a2`（版本 `1.0.7.20`）的芭蕾成长进度、上课历史对齐与分钟级课表。成长卡按 personal-wiki 课程指南展示升班参考与 XP；上课历史课程列保持统一起点；桌面周课表按实际起止分钟定位和伸展课程卡，半点落在小时中线，时间重叠课程自动分轨，空档只在整周没有课程实际占用时压缩。本地浏览器使用服务器现有 7 天 55 节脱敏 read model 验证：一小时课程宽约 120px、90 分钟课程宽约 180px，比例为 `1.5`，`09:30` 左边界与小时中点误差小于 `0.01px`；`2048px / 1501px / 1500px / 1101px` 使用桌面时间轴，`1100px / 390px` 使用逐日列表，均无整页横向溢出且控制台无页面错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-time-scaled-timetable-093239`，恢复服务器权威运行数据后重新生成 `project-meta.*` / `project-status.*`；部署恢复 stash 保留为 `before-78ab7a2-runtime-data`。本地与服务器完整检查、`nginx -t` 均通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 与 v7 Session 实验保持 active，rolling / full / 自动抢课 service 保持 inactive；本次没有访问闻道或触发同步、预约。

2026-07-29 已部署主分支 `b8dcd16`（版本 `1.0.7.21`）的芭蕾顶部刷新状态收纳。紧凑的“更新 7/29 00:00 · 已同步”移到全局顶部栏“芭蕾”标题旁，完整时间保留在悬停提示，正常状态不再在内容区独占空白行；异常告警仍保留为内容区首项。Codex 浏览器使用服务器现有脱敏 read model 验证：`2048px / 1501px / 1500px / 1101px / 1100px / 860px / 390px` 下状态均可见，三卡栅格分别按三列 / 两列 / 单列切换，整页无横向溢出。部署通过本地 Git bundle 将服务器从 `ab28b1a` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-ballet-header-095001`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*`；部署 stash 保留为 `0e4baac186d1d151f2183221d2f837fc72fc65be`。本地与服务器完整检查、`nginx -t` 及 reload 均通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 保持 `enabled / active`，rolling / full / 自动抢课 service 保持 `inactive`；v7 Session unit 在部署前后均为 `inactive`。本次没有访问闻道或触发同步、预约。

2026-07-29 已部署主分支 `9a42f10`（版本 `1.0.7.22`）的芭蕾成长评分协议。`SPEC.md` 现完整记录升班输入与公式、规律 / 间歇判定、L1–L5 课次与基础月份、全部 XP 课型权重、六级阈值和效果，并明确运行分数不写死、100 分只提示老师测评；`scripts/check.py` 会把规范表格与 `dash/app.js` 常量直接对照，单边修改会使检查失败。部署通过本地 Git bundle 将服务器从 `26a7e89` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-growth-contract-100118`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*`；部署 stash 保留为 `3a6263d3fe56a979860b68f1804b80bdfe09633c`。本地与服务器完整检查、评分协议一致性检查、`nginx -t` 及 reload 均通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 保持 `enabled / active`，rolling / full / 自动抢课 service 保持 `inactive`；本次没有访问闻道或触发同步、预约。

2026-07-29 已部署主分支 `c8e4abb`（版本 `1.0.7.23`）的独立芭蕾成长评分文档。根目录新增 `BALLET_GROWTH_SCORING.md`，集中记录有效数据、当前级别判断、规律 / 间歇口径、升班公式、L1–L5 参数、XP、六级效果与修改清单；`SPEC.md` 仅保留产品边界和入口，避免维护两份参数。`scripts/check.py` 已改为直接对照独立文档与 `dash/app.js` 常量。部署通过本地 Git bundle 将服务器从 `6547987` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-growth-guide-100953`，恢复服务器权威数据后重新生成 `project-meta.*` / `project-status.*`；部署 stash 保留为 `3ba2e051e02de4f0dd9a22f17d9e28555ee0bc1f`。本地与服务器完整检查、独立文档一致性检查、`nginx -t` 及 reload 均通过，未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，五个芭蕾 timer 保持 `enabled / active`，rolling / full / 自动抢课 service 保持 `inactive`；本次没有访问闻道或触发同步、预约。

2026-07-29 11:10 已部署主分支 `27cf7e9`（版本 `1.0.7.25`）的详情页顶栏收纳与芭蕾课表连续背景。服务器每小时 `:10` 的 Token 总账任务按既有流程暂存运行态账本、快进拉取 `origin/main`、恢复服务器权威账本并完成总账刷新；静态文件直接生效，无需触发芭蕾同步或预约。线上已登录页面确认资源从 `styles.css?v=174` / `app.js?v=147` 更新为 `styles.css?v=176` / `app.js?v=149`：Token、生活、同行记均删除内容区重复标题卡并将更新时间 / 状态移入全局顶栏，Token 四来源更新时间条正常；芭蕾小时背景连续、课程卡仍按实际分钟横跨时段。四个页面整页横向溢出均为 0，控制台无警告或错误；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`。本次公司网络出口在 `61.213.176.9`、`.12`、`.13` 间动态轮换，未为 SSH 扩大防火墙范围，因此未重复执行服务器侧 timer / service 状态检查。

2026-07-29 15:10 已部署主分支 `2661544`（版本 `1.0.7.26`）的芭蕾周课表配色收敛。服务器每小时 `:10` 的 Token 总账任务从 `origin/main` 拉取静态代码后直接生效，没有触发闻道同步或预约。线上公开 `styles.css?v=177` 与本地发布文件 SHA-256 均为 `5b5f592405404201417f7ae9272ca72c5bf0bf2181bc18fa6145c24b5bae59e6`，且命中新深玫瑰“今天”样式；未登录 Dash / 芭蕾数据 / 样式资源 / Blog 分别保持 `302 / 401 / 200 / 200`。公司网络对 SSH 目的地址使用动态企业 NAT，即使临时加入网页查询到的两个 `/32` 仍无法直连，因此本次不扩大 22 端口范围，也未重复执行服务器侧 timer / service 检查。

2026-07-29 19:20 已部署主分支 `d7e4163`（版本 `1.0.7.27`）的留白日历式芭蕾周课表。桌面改为日期横排、时间纵排的标准周日历，课程按实际分钟纵向伸展并在同日重叠时并排；`1200px` 以下切换逐日列表。已预约 / 排队中 / 已上完继续使用粉玫瑰 / 橙色 / 绿色实心状态卡。Codex 内置浏览器以 55 节合成周课表验证 `1600px / 1280px / 1201px / 1200px / 1100px / 860px / 390px`：所有断点整页横向溢出、课程裁切和移动卡片裁切均为 0，控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-192034-ballet-timetable-minimal`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，`maxnow-ballet-sync.timer`、`maxnow-ballet-full-sync.timer` 与 nginx 均为 `active`。本次只部署静态页面，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 20:05 已部署主分支 `7c928a7`（版本 `1.0.7.28`）的芭蕾课表时间轴与边框修正。整点文字现与对应横向分界线共用坐标，普通课程移除额外左侧色条并改为四边同色、同宽的课型纯色描边；已预约 / 排队中 / 已上完继续保持粉玫瑰 / 橙色 / 绿色实心状态。Codex 内置浏览器使用服务器现有 7 天 55 节脱敏 read model 验证：整点文字中心与网格分界线最大误差为 `0px`，普通课程四边颜色和宽度一致，`1201px / 1200px / 860px / 390px` 无整页横向溢出或课程裁切，控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-2005-ballet-grid-alignment`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 芭蕾数据 / Blog 保持 `302 / 401 / 200`，`maxnow-ballet-sync.timer`、`maxnow-ballet-full-sync.timer` 与 nginx 均为 `active`。本次只部署静态页面，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 20:27 已部署主分支 `fbb15ae`（版本 `1.0.7.29`）的芭蕾教室分栏与纯课次升班进度。桌面周课表在每天日期下固定分为“大教室 / 小教室”两列，同教室重叠课程只在自己的列内继续分轨；`1200px` 以下按日期、再按教室分组。成长进度移除基础月份与 100 分换算，只显示当前级别已上课次 / 目标课次，课程路径继续为 `L1 → L1.5 → L2 → L3 → L4 → L5`，XP 保持独立。Codex 内置浏览器使用生产 7 天 55 节脱敏 read model 验证：33 节大教室、22 节小教室全部归位，未识别教室为 0，整点误差为 `0px`；预约 / 排队 / 已上完仍为粉玫瑰 / 橙 / 绿实心状态，`2048px / 1600px / 1201px / 1200px / 860px / 390px` 无整页横向溢出。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-202704-ballet-room-count`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务和芭蕾 rolling / full timer 均为 `active`。本次只部署静态页面，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 21:00 已部署主分支 `3ee4b27`（版本 `1.0.7.30`）的芭蕾课表结束刻度与状态对比增强。桌面时间轴在最后一个小时底部补齐结束整点，当前生产 7 天 55 节脱敏课表明确显示 `22:00`；表头增加可约 / 可排队 / 已满 / 已取消图例，课程内状态标签使用绿 / 橙棕 / 深灰紫 / 红实心色并配对应浅底，已预约 / 排队中 / 已上完继续保留粉玫瑰 / 橙 / 绿实心整卡。Codex 内置浏览器验证 `22:00` 中心与最后一条网格线误差为 `0px`，14 个日期教室表头和 55 节课全部保留，`2048px / 1600px / 1201px / 1200px / 860px / 390px` 无整页横向溢出，控制台无警告或错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-210052-ballet-end-status`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务和芭蕾 rolling / full timer 均为 `active`。本次只部署静态页面，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 21:12 已部署主分支 `541b850`（版本 `1.0.7.31`）的芭蕾课表日期分界增强。桌面每天开始位置改为较深 `2px` 玫瑰灰竖线，同一天大教室 / 小教室之间保留浅色 `1px` 细线；日期表头、教室表头和时间网格的 7 条边界使用同一横坐标连续贯穿。Codex 内置浏览器使用生产 7 天 55 节脱敏课表验证：日期线为 `2px / rgb(212, 173, 190)`，教室线保持浅色细线，14 个教室表头与 55 节课全部保留，`2048px / 1600px / 1201px / 1200px / 860px / 390px` 无整页横向溢出，移动端逐日卡片不变，控制台无警告或错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-211242-ballet-day-divider`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务和芭蕾 rolling / full timer 均为 `active`。本次只部署静态样式，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 21:56 已部署主分支 `4a17c8a`（版本 `1.0.7.32`）的芭蕾课表日期分界柔化。撤销贯穿课表全高的 `2px` 玫瑰粗线，日期边界和同日教室边界统一使用 `1px` 细线，分别以 `rgb(223, 204, 212)` 和 `rgb(244, 238, 241)` 的暖灰粉深浅建立层级，课程卡、状态色和时间定位保持不变。Codex 内置浏览器使用生产 7 天 55 节脱敏课表验证：14 个教室表头和 55 节课全部保留，`2048px / 1600px / 1201px / 1200px / 860px / 390px` 无整页横向溢出，桌面 / 移动端切换正常，控制台无警告或错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-215604-ballet-day-divider-soft`，恢复服务器权威运行数据并重新生成 `project-meta.*` 后，服务器完整检查与 `nginx -t` 通过；未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务和芭蕾 rolling / full timer 均为 `active`。本次只部署静态样式，没有访问闻道或触发同步、预约、排队、取消或转课。

2026-07-29 22:18 已部署主分支 `ae9e4bf`（版本 `1.0.7.33`）的芭蕾课表报名与排队人数。同步器从课表源页面原有报名数 / 容量之外，新增解析独立 `Wait` 数字为脱敏 `waitlistCount`；前端显示为 `报名数/容量人 · 排N`，源站未提供时不推断。Codex 内置浏览器使用生产 7 天 55 节脱敏课表验证：45 节旧快照人数在 `2048px / 1600px / 1500px / 1365px / 1280px / 1201px / 1200px / 860px / 390px` 全部可见，课程内容裁切和整页横向溢出均为 0；源站格式测试值正确显示 `20/12人 · 排8`，控制台无警告或错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-222400-ballet-class-counts`，服务器 18 项芭蕾测试、完整检查与 `nginx -t` 通过。随后通过既有 rolling service 执行一次只读同步，结果为 `success / exit 0`，22:18:41 的 55 节课中 37 节带报名 / 容量、19 节带明确排队人数；自动预约 service 全程保持 `inactive`，没有提交预约、候补、取消或转课。未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务与 rolling / full timer 均为 `active`。

2026-07-29 22:45 已部署主分支 `ccadb21`（版本 `1.0.7.34`）的芭蕾课程卡信息分层。课程卡改为课程名、独立人数行、低权重老师行、底部时间 / 状态四层结构；空 `waitlistCount` 不再被转换成 `排队 0`，只有源站明确 `Wait` 才显示排队人数。Codex 内置浏览器使用生产 7 天 55 节脱敏课表在 `2048px / 1280px / 390px` 验证：37 节报名 / 容量与 19 节明确排队人数全部保留，课程卡内容溢出和整页横向溢出均为 0；中等桌面与 60 分钟紧凑卡隐藏老师但保留课程名、人数、时间和状态。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-224500-ballet-card-layout`，服务器完整检查、认证自检与 `nginx -t` 通过；未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务与 rolling / full timer 均为 `active`，自动预约 service 保持 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-29 23:10 已部署主分支 `6c982a6`（版本 `1.0.7.35`）的本人候补位次与紧凑课程老师修复。课表状态从预约快照匹配脱敏 `waitlistPosition` 并显示 `排队中 N`，与课程全班 `Wait` 人数保持独立；同步器后续直接把本人候补序号合入对应课表记录。宽桌面恢复 60 分钟课程老师名，`1101px–1500px` 中等桌面和重叠窄卡继续隐藏。Codex 内置浏览器使用生产 7 天 55 节脱敏课表验证当前本人候补为第 4 位，`2048px / 1280px / 390px` 均无课程内容或整页横向溢出。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260729-231019-ballet-waitlist-position`，恢复服务器权威运行数据后重新生成 `project-meta.*` 并合并 `token-usage.*`；部署 stash 为 `e8c5ddc7aee32f40d31e76dad9e0ba148857055b`。服务器 18 项芭蕾测试、完整检查、认证自检与 `nginx -t` 通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`；nginx、认证服务、rolling / full / 自动抢课 timer 均为 `active`，自动抢课 service 保持 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 00:02 已部署主分支 `b45b71f`（版本 `1.0.7.36`）的课次自动升班与十级小天鹅成长。升班进度达到当前规律 / 间歇目标后自动沿 `L1 → L1.5 → L2 → L3 → L4 → L5` 前进，已达成的规律升级不会因之后训练频率下降而回退；成长等级取消 XP 权重，全部实际上课每节计 1 节，并按 `0 / 10 / 25 / 45 / 70 / 95 / 120 / 145 / 170 / 200` 节进入 `Lv.1–Lv.10`，满 200 节到达满级。页面新增随十级演化的代码内 SVG 小天鹅和十段进度指示。Codex 内置浏览器验证 `2048px / 1501px / 1101px / 1100px / 390px` 布局与断点无横向溢出；实际代码边界验证覆盖 `9→Lv.1`、`10→Lv.2`、`199→Lv.9`、`200→Lv.10`、规律 / 间歇升班以及暂停后不回退。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-000155-ballet-auto-level-swan`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `9db0b5a8a001d4587ad6d9c53fc91fad6cf31dd3`。服务器 61 项芭蕾测试、完整检查、成长规则一致性检查与 `nginx -t` 通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 保持 `302 / 200 / 401 / 200`，nginx、认证服务与 rolling / full / 自动抢课 timer 均为 `active`，相关 service 保持 `inactive`。部署前已等待 00:00 计划同步自然完成并确认 `success / exit 0`；部署本身没有额外访问闻道，也没有触发预约、候补、取消或转课。

2026-07-30 11:00 已部署主分支功能提交 `8618631`（版本 `1.0.7.37`）的十阶段自然成长小天鹅图像。Owner 确认的二维粉嫩成长图已固化为 `dash/assets/ballet/swan-growth-sheet.png` 与十张 `512×512` 透明 PNG，前端随 `Lv.1–Lv.10` 确定性切换，不依赖运行时生成；Lv.1–Lv.3 为灰色绒毛雏鹅，Lv.4–Lv.6 为灰白换羽，Lv.7–Lv.9 为白色青年天鹅，Lv.10 为带克制光环的成年天鹅。Codex 内置浏览器验证桌面 `82×82`、手机 `70×70` 显示均无图片或整页溢出，控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-1100-ballet-swan-growth-art`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `9b310c3f356945e0f607114f3d261cf38bfd473e`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`，Lv.1 / Lv.10 图片资源均为 `200`；nginx、认证服务和三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 11:30 已部署主分支功能提交 `1e544b6`（版本 `1.0.7.38`）的小天鹅成长图视觉重心修正。成长等级块把“小天鹅 + 十段进度”整体在桌面端光学上提 `10px`、窄屏上提 `6px`，补偿低等级透明 PNG 顶部留白偏多造成的视觉下沉；十张素材、成长比例与等级切换逻辑未变。Codex 内置浏览器在 `1280px / 1100px / 390px` 验证可见小天鹅与右侧进度内容中心对齐、整页无横向溢出且控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-1130-ballet-swan-align`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `89b13724999c840e5262e8a6b2da1d267ce323f6`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog / `styles.css?v=196` 为 `302 / 200 / 401 / 200 / 200`；nginx、认证服务和三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 20:06 已部署主分支功能提交 `3b861eb` 与 `1080293` 的成长卡小天鹅可见主体对齐、课表排队 / 预约色阶加深，并以版本 `1.0.7.49` 补记生产发布状态。服务器此前停在 `9161113 / 1.0.7.46 / styles.css?v=203`，因此 Owner 仍看到旧的统一像素位移；本次发布升级为按十张 PNG 各自透明上边界百分比上提，并加载 `styles.css?v=205`。生产运行数据按服务器修改清单备份至 `/home/ubuntu/maxnow-deploy-backups/20260730-2006-swan-colors`，恢复后重新生成 `project-meta.*` 与合并 `token-usage.*`。本地与服务器完整检查、18 项芭蕾同步测试、`nginx -t`、生产脱敏数据视觉回环和访问边界均通过；`Lv.1` 可见主体与标题顶部基线偏差小于 `0.03px`，`2048px / 1200px / 390px` 无整页横向溢出，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`。部署没有访问闻道，也没有触发同步、预约、排队、取消或转课。

2026-07-30 20:10 已部署版本 `1.0.7.50` 的成长等级视觉中心修正。上一版把小天鹅可见顶部与 `Lv.N` 顶部对齐，但生产数据回环测得 `Lv.1` 鸭子可见主体中心仍比文字中心低约 `6.7px`；本次把等级摘要改为中心线排列，并按十张透明 PNG 的各自可见像素中心设置 `-21%` 至 `-1%` 的光学位移。生产运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-2010-swan-center`，恢复后重新生成 `project-meta.*` 与合并 `token-usage.*`。生产数据视觉回环确认桌面与手机端中心偏差均小于 `0.03px`，`1280px / 390px` 无整页横向溢出；服务器完整检查、18 项芭蕾同步测试、`nginx -t` 与访问边界通过。部署没有访问闻道，也没有触发同步、预约、排队、取消或转课。

2026-07-30 16:16 已部署主分支功能提交 `f049424`（版本 `1.0.7.45`）的成长等级与课程等级模块拆分。原“成长进度”总卡改为上下两张独立 `panel`，成长等级固定在上、课程等级在下；小天鹅移到成长等级右上角，经验条恢复完整内容宽度。Codex 内置浏览器在 `1600px / 1501px / 1500px / 1101px / 1100px / 390px` 验证模块顺序、断点布局、宠物与轨道分离、宽屏同顶同底及无横向溢出，控制台无错误。部署通过本地 Git bundle 将服务器从 `98f9f3e` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-1620-ballet-growth-modules`，除重新生成的 `project-meta.*`、`project-status.*` 与 `token-usage.*` 外恢复后与备份逐文件一致；部署 stash 为 `d2164f6ae8d8fb5c0d3ac484807503de546158bd`。服务器完整检查、`nginx -t`、运行数据一致性与访问边界均通过，未登录 Dash / 登录页 / 芭蕾数据 / `styles.css?v=202` / Blog 为 `302 / 200 / 401 / 200 / 200`；nginx、认证服务和三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 15:56 已部署主分支功能提交 `1f770e3`（版本 `1.0.7.44`）的本周当前训练时长与课程类型。训练时长改为已完成加已预约的确定小时，移除最喜欢的老师，底部以水平条展示同口径课程类型，并与低饱和完成率圆环组合。部署通过本地 Git bundle 将服务器从 `708a888` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-1552-ballet-week-course-types`，除重新生成的 `project-meta.*` 外恢复后与备份逐文件一致；部署 stash 为 `497c5eed12921241c1c20ca319b342300df46bc5`。生产脱敏数据回环预览确认训练时长 `5 小时`、已确定 `4 节`、课程类型“芭蕾 2 节 / 肌肉素质 1 节 / 软开 1 节”和完成率 `25%`；`1600px` 三张概览卡同顶、同底、等高且无整页横向溢出，控制台无错误。服务器完整检查、`nginx -t`、运行数据一致性与访问边界均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`；nginx、认证服务、rolling / full timer 为 `active`，自动抢课 timer 与 rolling / full / 自动抢课 service 为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 15:35 已部署主分支功能提交 `708a888`（版本 `1.0.7.43`）的本周训练洞察与过去课程层级。顶部“本周训练”新增按实际上完课程统计的最喜欢老师和低饱和圆形完成率，预计训练改为以小时为主值的“训练时长”；过去日期下包括已上完在内的全部课程统一降饱和。部署通过本地 Git bundle 将服务器从 `ab1e6c7` 快进，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-153542-ballet-week-insights`，恢复后除重新生成的 `project-meta.*` 外与备份逐文件一致；部署 stash 为 `fa30ac2d0e4b7caca5fad5a330818c759e44ae32`。生产脱敏数据回环预览确认“王嘉豪 · 1 节 · 1.5 小时”、完成率 `25%`、训练时长 `5–6.5 小时`，过去已上完课程为 `opacity 0.58 + saturate(0.52)`；`1600px` 三张概览卡同顶、同底、等高且无整页横向溢出，控制台无错误。服务器完整检查、`nginx -t`、运行数据哈希与访问边界均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`；nginx、认证服务和三个相关 timer 为 `active`，rolling / full / 自动抢课 service 为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 15:13 已部署主分支功能提交 `b258a12`（版本 `1.0.7.42`）的成长进度条对齐修复。紫色进度条移出“小天鹅 + 文字”两列布局并占满内层卡片宽度，小天鹅只留在轨道下方的信息行；Codex 内置浏览器在 `1600px` 实测蓝色与紫色轨道的左边、右边和总宽度差值均为 `0px`，`1280px / 1100px / 390px` 无整页横向溢出且控制台无错误。部署验证时服务器已由定时拉取快进到该提交，运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-151335-ballet-growth-bar-alignment`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`；三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 14:37 已部署主分支功能提交 `784dbde`（版本 `1.0.7.41`）的成长等级文案修正。紫色“成长等级”标题只显示当前 `Lv.N`，不再显示“第 N 阶段 → 第 M 阶段”；下方分别展示“本级 N / M 节”和“还差 N 节升级到 Lv.M”。Codex 内置浏览器宽屏预览确认标题仅为 `Lv.1`、整页无横向溢出且控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-143720-ballet-growth-level-copy`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `41878e66df06723b0030823b69c6be8890dbbdf6`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`；三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 14:27 已部署主分支功能提交 `a05ab97`（版本 `1.0.7.40`）的成长等级聚焦改版。紫色“成长等级”删除 `1–10` 全量编号与重复说明，只保留“当前阶段 → 下一阶段”、本阶段已上 / 目标课次、剩余课次和当前阶段小天鹅；成长卡底部自动更新说明同步删除。Codex 内置浏览器在 `1600px / 1280px / 1100px / 390px` 验证三张宽屏概览卡同顶同底等高、成长区无全量等级、整页无横向溢出且控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-142706-ballet-growth-next-step`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `04df458fa25657b04550a7cbdf9e873c99f70436`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog 为 `302 / 200 / 401 / 200`；三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-30 12:47 已部署主分支功能提交 `dea362b`（版本 `1.0.7.39`）的成长进度信息区分。成长卡顶部删除重复的 `Lv.N`；蓝色块改为“课程等级”，显示课程路径、已上 / 目标课次和距离下一课程等级的剩余课次；紫色块继续叫“成长等级”，用 `1–10` 十个编号节点和“第 N 阶段”替代第二条相似进度条，直接显示累计课次与距离下一成长阶段的剩余课次。规则内部仍保持 `L1 → L1.5 → L2 → L3 → L4 → L5` 和 `Lv.1–Lv.10` / 200 节满级。Codex 内置浏览器在 `1280px / 1100px / 390px` 验证十个阶段完整显示、两块信息无横向溢出且控制台无错误。部署前运行数据备份位于 `/home/ubuntu/maxnow-deploy-backups/20260730-124721-ballet-growth-clarity`，恢复服务器权威运行数据后重新生成 `project-meta.*`；部署 stash 为 `64b100d5c2415f8126d6d618536b0b83d42779e9`。服务器 61 项芭蕾测试、完整检查与 `nginx -t` 均通过，未登录 Dash / 登录页 / 芭蕾数据 / Blog / `styles.css?v=197` 为 `302 / 200 / 401 / 200 / 200`；nginx、认证服务和三个相关 timer 为 `active`，rolling / full / 自动抢课 service 均为 `inactive`。本次没有访问闻道，也没有触发同步、预约、候补、取消或转课。

2026-07-28 已部署主分支 `87bd4aa`（版本 `1.0.5.33`）的芭蕾实时查询 Skill。三轮部署前备份分别位于 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-live-ef5323`、`/home/ubuntu/maxnow-deploy-backups/20260728-ballet-live-fix-RDxVpv` 和 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-live-marker-pp8CNr`；运行数据按服务器权威来源精确恢复。服务器 OpenClaw Skill 入口已链接到仓库 `openclaw/maxnow-ballet-live`。首次验收依次发现 transient 命令参数不展开 `%d`、课表中文标题不稳定，最终改为读取 `CREDENTIALS_DIRECTORY` 与校验 `classtable` 结构；预约实时查询成功返回 4 条脱敏记录，课表实时查询于 11:12:34 返回当天 7 节课。最终结果为 `source=wenda-live`、`live=true`、单次 1 个 GET；查询前后 `dash/data/ballet.*` 与 `/var/lib/maxnow-ballet` 五个私有状态文件哈希不变，临时 `wenda-session.json` 凭据挂载已清理，服务器全仓检查通过。

2026-07-28 已部署主分支 `93570a7`（版本 `1.0.5.29`）的芭蕾周课表与状态校准。两次部署前的公开运行数据分别备份在 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-timetable-GvlS8U` 和 `/home/ubuntu/maxnow-deploy-backups/20260728-ballet-status-fix-scTpbO`，私有账本另存 root-only 备份。生产 rolling 同步成功，当前课表为 2026-07-27 至 2026-08-02 共 7 天、55 节；源站日期选择器可见至 2026-10-31，但实际有课只到 2026-08-02。状态校准后仅 3 节本人已预约使用粉玫瑰高亮、1 节本人候补使用橙色高亮，20 节普通“可排队”课程保留状态但不高亮。`maxnow-ballet-sync.timer` 已安装每日 00:00 与周日 14:20 两个 `OnCalendar`，月度 full 保持每月 1 日 00:47；两个 timer 与 v6 Session 探针均为 active。服务器 18 项同步测试、全仓检查、`systemd-analyze verify`、`nginx -t`、脱敏字段断言和访问边界均通过。

2026-07-27 17 时完成芭蕾只读训练闭环的正式验证与 timer 启用。部署前 `dash/data` 和 `/var/lib/maxnow-ballet` 已备份至 `/home/ubuntu/maxnow-deploy-backups/ballet-readonly-loop-cvbcBr`；服务器 14 项同步器测试、全仓检查与一次 production rolling service 均通过。正式 read model 保留 2 条实际上课、3 条正式预约、1 条候补第 4 位；四条未来课程均解析出 2 / 11 小时相对取消规则对应的绝对截止时间；课程卡为 39 / 40 次、有效至 2027-01-23，本周预计 3–4 节、240–330 分钟。read model 无 PHPSESSID、会员卡号、会员 / 源记录标识或原始响应。`/etc/maxnow-ballet/enable-sync` 为 `root:root 0600`；两个 timer 已 `enabled / active / waiting`，下次触发分别为 2026-07-28 00:17 和 2026-08-01 00:47。隔离验证使用的 `/tmp/maxnow-sync-ballet-preview-20260727.py`、`/var/lib/maxnow-ballet-preview-20260727` 及其 private StateDirectory 已删除。

2026-07-27 课程卡预测改为按卡独立计算。部署前 `dash/data` 和 `/var/lib/maxnow-ballet` 已备份至 `/home/ubuntu/maxnow-deploy-backups/ballet-card-forecast-eYFyLE`；服务器 15 项同步器测试、全仓检查和一次 production rolling service 均通过。当前卡明确以 2026-07-26 为开卡日，页面显示第 2 / 182 天、到期前所需 1.5 节 / 周、按每周 2 节预计 2026-12-10 用完，以及每周 1 节时到期约剩 13 节。因为开卡未满 28 天，`observedClassesPerWeek` 和 `observedCanFinish` 均为空，read model 不再包含固定窗口 `historyWindowDays` / `currentClassesPerWeek`。每日和月度 timer 保持 `active`。

2026-07-27 删除芭蕾内容区重复标题卡。部署前页面文件已备份至 `/home/ubuntu/maxnow-deploy-backups/ballet-compact-header-kS2cEb`；线上只保留低权重“数据更新”时间，下一节预约成为首个全宽有效模块，不再显示 `Ballet Progress / 芭蕾 / 已同步` 重复信息。服务器全仓检查与 `nginx -t` 通过，匿名访问边界保持 Dash `302`、`ballet.json` `401`、Blog `200`，页面缓存为 `styles.css?v=148` / `app.js?v=124`。

2026-07-27 按使用优先级重排芭蕾页面。部署前页面文件已备份至 `/home/ubuntu/maxnow-deploy-backups/ballet-layout-priority-NT0sXO`；线上顺序为更新时间 / 下一节课、本周训练 / 课程卡、所有预约、上课统计、上课历史、PHPSESSID 实验详情。1280px 下本周训练与课程卡分别约 313px / 650px 宽、均为 414px 高；1200px 及以下按顺序堆叠。PHPSESSID 详情默认收起，摘要可聚焦并保留异常状态。服务器全仓检查与 `nginx -t` 通过，匿名访问边界保持 Dash `302`、`ballet.json` `401`、Blog `200`，样式缓存为 `styles.css?v=149`。

2026-07-27 合并“下一节预约”与“所有预约”。部署前页面文件已备份至 `/home/ubuntu/maxnow-deploy-backups/20260727-ballet-bookings-merge-98RqR9`；线上不再重复渲染独立下一节卡，“所有预约”移到页面顶部，第一条以“下一节”和浅粉背景突出，并保留绝对取消截止时间。1280px 下首条高约 93px；390px 下列表自然单列，文档宽度与视口内容宽度均为 375px，无横向溢出。服务器全仓检查与 `nginx -t` 通过，匿名访问边界保持 Dash `302`、`ballet.json` `401`、Blog `200`，三个芭蕾 timer 均保持 `active`，页面缓存为 `styles.css?v=150` / `app.js?v=125`。

2026-07-27 部署主分支 `9a872ee`（版本 `1.0.5.20`），将顶部预约区重新拆为两个同级面板：左侧约 1/3 展示下一节，右侧约 2/3 展示全部预约且包含下一节。部署前页面和整份运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-ballet-booking-tabs-0oS30D`；服务器运行数据在拉取后原样恢复。1440px 下两面板同顶同底、宽度比约 `1:1.92`；390px 下单列堆叠且无横向溢出。服务器全仓检查与 `nginx -t` 通过，匿名访问边界保持 Dash `302`、`ballet.json` `401`、Blog `200`；每日、月度和 Session 状态三个芭蕾 timer 均保持 `enabled / active`，enable gate 继续存在，部署过程未访问闻道。页面缓存为 `styles.css?v=151` / `app.js?v=126`。

2026-07-27 部署主分支 `187419f`（版本 `1.0.5.21`），将芭蕾页顶部改为“下一节预约 / 本周训练 / 课程卡”三个同级等宽面板，并把“所有预约”下移为独立全宽面板。部署前页面与整份运行数据备份在 `/home/ubuntu/maxnow-deploy-backups/20260727-225549-ballet-top-three-tabs`；服务器运行数据在拉取后原样恢复并重新生成 `project-meta.*`。本地浏览器验证 2048px 下三卡同顶、同底、等高且各宽约 556px，`1200px` 及以下按使用顺序堆叠，`860px` / `390px` 无横向溢出；服务器全仓检查与 `nginx -t` 通过，匿名访问边界保持 Dash `302`、`ballet.json` `401`、Blog `200`。每日、月度和 Session 状态三个芭蕾 timer 均保持 `enabled / active`，enable gate 继续存在，部署过程未访问闻道。页面缓存为 `styles.css?v=152` / `app.js?v=126`。

2026-07-27 部署主分支 `56b8e23`（版本 `1.0.5.22`），移除独立“下一节预约”卡，将“所有预约 / 本周训练 / 课程卡”合并为首屏三列；预约列表第一节（周二 7 月 28 日）作为“下一节”突出显示，桌面高度 `190px`，其余预约为 `60px` 紧凑行，移动端 `390px` 下大小对比约 `2.18` 倍，所有检查宽度均无横向溢出。部署前备份到 `/home/ubuntu/maxnow-deploy-backups/20260727-230759-ballet-booking-hierarchy`；恢复运行时数据时按服务器实际修改路径精确恢复，保留了并发提交 `5295795` 更新的 `codex-usage.*`。服务器 `scripts/check.py`、`nginx -t`、nginx reload、访问边界（Dash `302` / 芭蕾数据 `401` / Blog `200`）及芭蕾三个 timer 的 `enabled + active` 状态均通过，未访问闻道业务接口。静态缓存版本为 `styles.css?v=153` 与 `app.js?v=127`。

2026-06-17 晚间已部署参考风格刷新版本：

```text
deployed commit: 2290eca Merge reference style refresh
dash.maxnow.cn: 200 MaxNow
blog.maxnow.cn: 200 MaxNow Blog
nginx: config test ok, reload ok
```

2026-06-19 已部署豆奶详情页和 Blog / Dash 视觉微调版本：

```text
deployed commit: 8d099f1 Merge dounai and blog UI polish
dash.maxnow.cn: 200
blog.maxnow.cn: 200
blog.maxnow.cn/topics.html: 200
nginx: config test ok, reload ok
```

2026-06-19 已修复豆奶签到数据写入路径分叉问题：

```text
root 签到脚本: /root/.openclaw/daily_checkin.sh
root 数据生成脚本: /root/.openclaw/gen_checkin_data.py
备份: /root/.openclaw/gen_checkin_data.py.bak-20260619-dounai-sync
旧数据出口: /root/MaxNow/dash/data/dounai_checkin.json
线上数据出口: /var/www/maxnow-dashboard/dash/data/dounai_checkin.json
```

豆奶签到仍由 root 的 OpenClaw 自动化在每天 9 点左右执行。`gen_checkin_data.py` 现在会把同一份 `dounai_checkin.json` 同时写入旧 OpenClaw 工作区和 nginx 正在读取的线上部署目录，避免页面继续停留在旧记录。

2026-06-21 已扩展 `/root/.openclaw/gen_checkin_data.py`：生成 `dounai_checkin.json` 时会用现有豆奶登录态只读打开 `https://dounai.pro/user/panel`，抓取 `剩余流量(主)`、`账号有效期 (0级)` 和 `VIP有效期 (1级)`，写入 `account` 字段。页面据此展示剩余可用流量、到期日和按剩余天数折算的每日可用流量。脚本也会按日期维护 `account_history`，每天覆盖 / 追加当天账号快照，用于展示近 30 天账号日均可用流量趋势。脚本更新前已备份到：

```text
/root/.openclaw/gen_checkin_data.py.bak-20260621-account-summary
/root/.openclaw/gen_checkin_data.py.bak-20260621-account-history
```

当前已验证抓到的账号快照：

```text
remaining_flow_label: 1.29TB
account_expires_at: 2027-05-01 20:04:52
vip_expires_at: 2027-04-30 10:15:41
daily_available_mb: 4321.61
```

2026-06-21 已部署 Dash 顶栏和豆奶详情页自适应微调版本：

```text
changes: 移除 Dash 顶栏重复域名；豆奶详情页顶部 tab 和内部指标改为按宽度自适应换行
dash styles version: styles.css?v=41
```

同日已补充部署桌面端豆奶指标宽度修正：

```text
changes: 恢复豆奶详情页桌面端顶部 tab 原始横排比例；内部指标桌面端三列铺满，中小屏再换行
dash styles version: styles.css?v=42
```

2026-06-23 已部署 Home 顶部天气卡和小日历 widget 调整版本：

```text
deployed commit: f7ee6bb Scale top widget content further
changes: Home 顶部新增北京市海淀区天气卡；天气卡与小日历拆成独立同级 widget；两个 widget 外框等高，内部内容放大；天气数据由 runtime 定时刷新
dash styles version: styles.css?v=58
dash app version: app.js?v=42
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260623-235840-before-weather-widgets
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200
```

2026-06-24 已部署 Home 天气卡底部信息分隔点微调：

```text
deployed commit: fd7b997 Add weather meta separators
changes: 天气卡底部地点、天气状态和低温 / 高温之间加入轻量小圆点分隔；Dash 样式缓存版本提升到 styles.css?v=59
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://blog.maxnow.cn 200
```

2026-06-24 已部署云服务 tab：

```text
feature merge commit: 8aa8400 Merge cloud services dashboard tab
changes: Dash 左侧导航在 Token 下方新增“云服务”tab，只读列出服务器自动化、数据同步、Token 用量采集方案、豆奶签到和 nginx / HTTPS 托管边界
dash styles version: styles.css?v=60
dash app version: app.js?v=44
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200
```

2026-06-24 已部署 Home 天气卡底部文字自适应微调：

```text
deployed commit: c336d60 Merge weather meta text fit
changes: 天气卡底部地点、天气状态和低温 / 高温接近溢出时自动收小字号；Dash 缓存版本提升到 styles.css?v=60、app.js?v=44
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://blog.maxnow.cn 200
```

2026-06-24 已部署 Dash tab 间距、天气更新时间和云服务卡片层级修复：

```text
deployed commit: 5ac9126 Merge tab spacing and cloud hierarchy fixes
changes: 修复豆奶顶部 tab 间距；恢复 Token 页范围切换为右侧紧凑选项；Home 天气卡显示 HH:mm 更新时间；云服务页基础运行同步显式列出 logs/weather.log；强化云服务卡片顶部信息并弱化底部明细
dash styles version: styles.css?v=63
dash app version: app.js?v=45
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-092405-before-tab-spacing-cloud
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=63 200；https://dash.maxnow.cn/app.js?v=45 200；https://blog.maxnow.cn 200
```

2026-06-24 已部署 Home 卡片操作和云服务系统状态入口：

```text
deployed commit: c941944 Merge home card actions
changes: Home 近期待办右上入口改为“更多”；Home Token 近期用量右上角改为更新时间；Home 系统状态卡支持点击 / Enter / Space 跳转云服务；云服务页新增系统状态卡复用 dashboardData.system；记录噗噗每日待办提醒后续项
dash styles version: styles.css?v=65
dash app version: app.js?v=47
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-095712-before-home-card-actions
verification: python3 scripts/check.py ok；python3 scripts/update_data.py project-meta ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=65 200；https://dash.maxnow.cn/app.js?v=47 200；https://blog.maxnow.cn 200
```

2026-06-24 已部署我和 Ricky 的同行记页面：

```text
deployed commit: b7d02aa Merge Ricky companion map
changes: Dash 左侧导航新增“同行记”并放在最后一个 tab；页面使用 Leaflet + CARTO Voyager 真实地图展示我和 Ricky 的共同足迹；新增 dash/data/ricky.* 和 scripts/sync_ricky_travel.py，从 private personal-wiki 的 wiki/relationships/ricky-travel.json 同步数据；地点和旅行记录暂时只进入地图 marker / popup，不单独铺列表
dash styles version: styles.css?v=69
dash app version: app.js?v=52
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-210052-before-ricky-map
verification: python3 scripts/update_data.py runtime ok，同步 11 个 Ricky 地点和 4 条记录；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=69 200；https://dash.maxnow.cn/app.js?v=52 200；https://blog.maxnow.cn 200
```

2026-06-24 已部署同行记地图微调：

```text
deployed commit: 72dfbd6 Merge Ricky map display tuning
changes: 北海道地图点显示名缩短为“北海”；同行记页面左右留白收窄，地图高度提高，Leaflet fitBounds 最大缩放从 4 降到 3，让地图更宽并显示更多周边区域
dash styles version: styles.css?v=70
dash app version: app.js?v=53
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-212002-before-ricky-map-tune
runtime data stash before deploy: before-ricky-map-tune-runtime-data
verification: python3 scripts/update_data.py runtime ok，同步 11 个 Ricky 地点和 4 条记录；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/data/ricky.json 200；https://dash.maxnow.cn/styles.css?v=70 200；https://dash.maxnow.cn/app.js?v=53 200
```

2026-06-24 已部署同行记显式地图标签和正方形地图：

```text
deployed commit: df771be Merge explicit Ricky map labels
changes: personal-wiki Ricky 旅行地点新增 map_label；MaxNow 同步为 mapLabel，marker 不再取地点名前两个字；11 个标签为北京、札幌、东京、北海、大理、大同、天路、天津、沈阳、布统、阿那亚；同行记地图容器改为正方形居中展示
dash styles version: styles.css?v=71
dash app version: app.js?v=54
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-214401-before-ricky-labels-square
runtime data stash before deploy: before-ricky-labels-square-runtime-data
verification: python3 scripts/update_data.py runtime ok，同步 11 个 Ricky 地点和 4 条记录；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/data/ricky.json 200；https://dash.maxnow.cn/styles.css?v=71 200；https://dash.maxnow.cn/app.js?v=54 200；线上 ricky.json mapLabel 列表确认正确
```

2026-06-24 已部署 Codex Token 本机可读日志统计：

```text
deployed commit: 5e51d5c Add Codex token usage ledger
changes: 新增 Codex session `token_count` 本机可读日志账本、OpenClaw / Codex 统一 Token 总账和 Token 页统一数据入口；Codex 口径为本机可读 `.codex/sessions` 最终 `total_token_usage`，不导出 prompt / response 正文
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260624-225818-before-codex-token-usage
verification: python3 scripts/check.py ok；python3 scripts/update_data.py token-usage ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/app.js?v=55 200；https://dash.maxnow.cn/data/token-usage.json 200
```

2026-06-24 已部署 Token 缓存命中率和 Codex 模型 / 费用口径修正：

```text
deployed commit: 408cc6a Fix token cache rate and model cost basis
changes: Token 顶部新增缓存命中率；Codex 模型占比和调用列表显示 `gpt-5.5` 等真实模型名；Codex 费用改为 OpenAI API 等价估算并计入总费用
runtime data stash before deploy: before-token-model-cost-runtime-usage
verification: python3 scripts/update_data.py token-usage ok；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=72 200；https://dash.maxnow.cn/app.js?v=56 200；https://dash.maxnow.cn/data/token-usage.json 200；线上 token-usage 显示模型 `gpt-5.5`、缓存命中率 94.49%、估算费用 $590.10
```

2026-06-27 已部署本机 Codex Token 定期上报脚本：

```text
deployed commit: 25859dc Merge local Codex report SSH fix
changes: 新增 Windows 本机 Codex Token 上报脚本和 Task Scheduler 安装脚本；本机任务每 1 小时静默运行，只提交 codex-usage/token-usage 数据；服务器部署侧只合并 token-usage，不在服务器刷新本机 Codex collector；修复 PowerShell 远端 bash 脚本 CRLF 和 SSH 失败未冒泡问题
first manual report: 本机采集 86 个 Codex usage sessions，提交 d3e3f7c Update local Codex token usage，并推送到 origin/main
hourly hidden update: 2026-06-27 将任务改为每 1 小时静默运行；Task Scheduler action 先使用 powershell.exe -WindowStyle Hidden，任务设置 Hidden=true；远端 token 合并改为 base64 SSH payload，并按 SSH exit code 判断成败，避免 CRLF 和 git pull stderr 误判
no-flash update: 2026-07-02 将 Task Scheduler action 改为 wscript.exe scripts/report_codex_usage_hidden.vbs，由 VBS 以 window style 0 启动 PowerShell 上报脚本，避免 powershell.exe 仍可能产生的瞬时 console 闪窗
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/data/token-usage.json 200；隐藏计划任务手动启动后 LastTaskResult=0；服务器 HEAD 17f537d
```

2026-06-27 已部署豆奶图表动态刻度和 Token 默认范围修正：

```text
deployed commit: 613b64c Update local Codex token usage
included code commit: 55a1247 Fix chart scaling and token default range
changes: 折线图 y 轴对高位小波动数据使用动态刻度；豆奶日均可用流量图不再被 0 起点压扁；Token 页面默认范围从 7d 改为 1d
dash app version: app.js?v=57
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/app.js?v=57 200；https://blog.maxnow.cn 200
```

2026-06-27 已部署豆奶 GB 图表整数 y 轴刻度修正：

```text
deployed commit: fbe02f2 Use integer axis for dounai GB chart
changes: 豆奶“近 30 天日均可用流量”图保留动态缩放，但 y 轴边界改为整数 GB；4.19-4.26GB 这类数据展示为 4GB 到 5GB，点位标签仍保留两位小数
dash app version: app.js?v=58
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/app.js?v=58 200；线上 dash/app.js 确认 integerYScale 已启用
```

服务器部署博客预览时，曾将旧路径 `data/dashboard.*` 和 `data/wiki-todos.*` 备份到：

```text
~/maxnow-deploy-backups/20260617-180826
```

拉取新目录结构后，这些运行数据已恢复到 `dash/data/dashboard.*` 和 `dash/data/wiki-todos.*`。因此服务器工作区允许这些数据文件保持未提交状态，由后续同步脚本继续维护。

## GitHub CLI / private 仓库读取

2026-06-17 已确认服务器安装了 GitHub CLI：

```bash
command -v gh
gh auth status
```

当前服务器上的 `gh` 已授权为 `V-ioi-V`，scope 包含 `repo`，可读取 private `V-ioi-V/personal-wiki`。

验证 private personal-wiki 读取：

```bash
gh api 'repos/V-ioi-V/personal-wiki/contents/wiki/tasks/todo.json?ref=main' --jq .name
```

刷新 MaxNow 的 personal-wiki 待办缓存：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/sync_wiki_todos.py
python3 scripts/check.py
```

统一运行入口：

```bash
python3 scripts/update_data.py runtime
python3 scripts/update_data.py weather
python3 scripts/update_data.py market-indices
python3 scripts/update_data.py project-status
python3 scripts/update_data.py openclaw-usage
python3 scripts/update_data.py codex-usage
python3 scripts/update_data.py codex-macos-usage
python3 scripts/update_data.py token-usage
python3 scripts/update_data.py ai-last30
python3 scripts/update_data.py project-meta
python3 scripts/update_data.py wrap all
```

`runtime` 是服务器定时任务使用的安全入口，只刷新 wiki-todos、Ricky 旅行记录、生活页吃啥候选、天气、行情指数、系统状态、MaxNow 项目元信息和 wrapper，不覆盖 Owner 的今日判断或独立项目状态。`weather` 会刷新北京市海淀区天气卡，数据源为 Open-Meteo 免费 forecast API。`market-indices` 会刷新纳指100、标普500、上证指数、深证成指和创业板指，数据源为腾讯公开行情接口。`life-foods` 会从 private personal-wiki `wiki/life/food-picker.md` 同步生活页吃啥候选。`project-status` 会从 `ROADMAP.md` 显式刷新 `dash/data/project-status.*` 的当前主线 / 待推进、来源时间、生成时间和内容指纹；ROADMAP Now / Next / Done 变化后必须执行，且不会修改 `dashboard.today`。`openclaw-usage` 刷新 OpenClaw 源账本并合并统一 Token 总账；`codex-usage` 刷新 Windows 兼容本机 Codex 源账本并合并统一 Token 总账；`codex-macos-usage` 刷新 macOS 本机 Codex 源账本并合并统一 Token 总账；`token-usage` 只合并现有源账本。`ai-last30` 会刷新中文 AI 前沿简报和 Last-30 滚动记忆，优先正式发布、过滤客户案例并跨栏目去重；采集脚本本身不调用模型、不消耗 token。

本机 Windows 可直接在仓库目录运行：

```powershell
python scripts/update_data.py codex-usage
python scripts/check.py
```

本机 Windows 定期上报可以安装计划任务：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install_local_codex_usage_task.ps1
```

默认任务名为 `MaxNow-Local-Codex-Usage-Report`，固定每小时 `:02` 静默运行。安装脚本会注册 hidden task，最长运行 10 分钟。Owner Windows 机器上当前使用专用 clone `D:\Personal\MaxNow-token-report`；Task Scheduler action 使用 `wscript.exe "D:\Personal\MaxNow-token-report\scripts\report_codex_usage_hidden.vbs"`，VBS launcher 再以 window style 0 启动 `scripts/report_codex_usage.ps1`。该任务要求运行目录在 `main` 且无无关脏文件，只提交 `dash/data/codex-usage.*` 源账本并推送到 `origin/main`。该 clone 的 GitHub remote 使用 `ssh://git@ssh.github.com:443/V-ioi-V/MaxNow.git`。不要在服务器运行 `python3 scripts/update_data.py codex-usage`，否则会用服务器 `.codex` 覆盖 Windows 账本。

2026-07-06 修复过一次 Windows 专用 clone 上报卡住：主工作区 `D:\Personal\MaxNow` 配有 repo-local GitHub 代理，但 `D:\Personal\MaxNow-token-report` 缺少同样配置，导致计划任务在 `git pull --ff-only origin main` 处卡住或报 `Recv failure: Connection was reset`。当时的 HTTPS remote 使用过以下 repo-local 代理；2026-08-02 改用 GitHub SSH 443 后，这组配置不再是当前传输路径：

```powershell
git -C D:\Personal\MaxNow-token-report config http.proxy http://127.0.0.1:7897
git -C D:\Personal\MaxNow-token-report config https.proxy http://127.0.0.1:7897
```

如果任务显示长时间 `Running` 且日志停在 `fetch latest origin/main`，先检查 SSH 443 连通性与 host-key 校验。2026-08-02 起，Windows 上报与 macOS 使用相同的生成提交恢复边界：每轮先 fetch；若本地独有提交的标题全部为 `Update local Codex token usage`，且每个提交只改 `dash/data/codex-usage.json/.js`，脚本可自动 reset 到最新 `origin/main`、重新生成，并在 push 并发冲突时最多重试 3 次。上次中断若只留下这两份未提交生成文件，也可在确认无越界改动后恢复；任何人工提交或其他文件改动都必须停止并人工检查。Git / Python 任一步骤非零都会让任务失败，不再出现 push 被拒绝但 `LastTaskResult=0` 的假成功。人工处理既有分叉时仍应先为当前 HEAD 建本地备份分支，再运行加固后的任务。

本机 macOS 可直接在仓库目录运行：

```bash
python3 scripts/update_data.py codex-macos-usage
python3 scripts/check.py
```

本机 macOS 定期上报可以安装 launchd 任务：

```bash
bash scripts/install_local_codex_usage_launchd.sh
```

默认 label 为 `cn.maxnow.local-codex-usage-report`，通过 `StartCalendarInterval` 固定每小时 `:00` 运行。launchd 调用 `scripts/report_codex_usage.sh`，要求专用工作区位于 `main` 且无无关脏文件，只提交 `dash/data/codex-macos-usage.*` 并推送到 `origin/main`。Git HTTP 低速边界和 SSH keepalive 会让网络卡住后失败退出；日志写入 `~/Library/Logs/MaxNow/local-codex-usage-report.log`。

2026-07-14 起，macOS 上报会在每轮开始 fetch 最新 `origin/main`。如果专用 clone 因上次 push 被并发提交抢占而分叉，脚本只在所有本地独有提交标题均为 `Update macOS Codex token usage`、且只修改 `dash/data/codex-macos-usage.json/.js` 时自动 reset 到最新主线并重新生成；push 冲突同一轮最多重试 3 次。任何人工提交、其他提交标题或越界文件都会阻断自动恢复并写入日志，必须人工检查，禁止直接扩大自动 reset 范围。

2026-07-28 修复 macOS 上报专用 clone 的中断残留死锁：若上一次运行在生成 `dash/data/codex-macos-usage.json/.js` 后、提交前被一致性检查中断，下一轮会先确认没有任何越界改动，再恢复这两个任务自有生成文件并继续 fetch / 重新生成。任何代码、文档或其他数据文件改动仍会阻断自动恢复。该修复用于避免旧主线中的一次 Ballet 自检权限错误留下生成文件后，使任务永远停在“工作区不干净”阶段。

2026-07-07 已将 Owner macOS 的 launchd 任务改为使用专用 clone `/Users/bytedance/.maxnow-token-report`，plist 位于 `~/Library/LaunchAgents/cn.maxnow.local-codex-usage-report.plist`。原先指向 `/Users/bytedance/Desktop/Personal/MaxNow` 时，launchd 被 macOS Desktop 隐私权限拦截，日志出现 `Operation not permitted`，`launchctl print gui/501/cn.maxnow.local-codex-usage-report` 显示 `last exit code = 126`。修复命令为：

```bash
git clone git@github.com:V-ioi-V/MaxNow.git /Users/bytedance/.maxnow-token-report
bash scripts/install_local_codex_usage_launchd.sh --repo-root /Users/bytedance/.maxnow-token-report --run-now
```

修复后手动触发验证成功：`launchctl` 上次退出码为 `0`，`~/Library/Logs/MaxNow/local-codex-usage-report.log` 记录 `2026-07-07 17:32` 成功提交 `Update macOS Codex token usage`，线上 `token-usage.json` 的 `Codex macOS` 来源更新时间为 `2026-07-07 17:32`。

Codex collector 只读取 `.codex/sessions/**/*.jsonl` 中的 `token_count`、`turn_context.model` 和 `task_complete.duration_ms`，按 `total_token_usage` 相邻快照的正向增量与原始事件日期记账，并在同一会话树内去重分叉文件继承的历史；导出 token、已完成任务活跃时长、时间、来源、模型和费用估算，活跃时长不包含轮次之间空闲时间，不导出 prompt / response 正文。Windows、macOS、server 继续使用三个独立源账本。

服务器每小时 `:05` 刷新 OpenClaw 源账本，root crontab 使用 `MAXNOW-TOKEN-SOURCE-REFRESH` 标记块：

```cron
# BEGIN MAXNOW-TOKEN-SOURCE-REFRESH
5 * * * * cd /var/www/maxnow-dashboard && /usr/bin/flock -n /tmp/maxnow-token-source-refresh.lock /bin/bash scripts/refresh_token_sources_on_server.sh >> /var/www/maxnow-dashboard/logs/token-source-refresh.log 2>&1
# END MAXNOW-TOKEN-SOURCE-REFRESH
```

ubuntu crontab 在每小时 `:10` 拉取本机源账本并发布统一 Token 总账：

```cron
# BEGIN MAXNOW-TOKEN-USAGE-REFRESH
10 * * * * cd /var/www/maxnow-dashboard && /usr/bin/flock -n /tmp/maxnow-token-usage-refresh.lock /bin/bash scripts/refresh_token_usage_on_server.sh >> /var/www/maxnow-dashboard/logs/token-usage-refresh.log 2>&1
# END MAXNOW-TOKEN-USAGE-REFRESH
```

该任务的 GitHub Git transport 固定使用 SSH 443。服务器 `ubuntu` 使用 MaxNow 仓库专用只读 deploy key，仓库级 `core.sshCommand` 指向该 key；不得改回 GitHub HTTPS 或 SSH 22。私钥只保存在服务器 `~/.ssh` 且权限为 `0600`，公钥在 GitHub 仓库 Deploy keys 中保持只读。验证时只输出认证是否成功和 remote URL，不输出私钥内容。

总账脚本在拉取前把 `openclaw-usage`、三路 Codex usage、统一 `token-usage` 与 `project-meta` 的 JSON / JS 原样备份到 `/tmp/maxnow-token-usage-refresh/<timestamp>`，再清理这些受管工作树文件并执行 fast-forward pull。若三次拉取仍失败，必须恢复全部备份后退出；成功后只恢复服务器权威 `openclaw-usage.*` / `codex-server-usage.*`，再合并总账。不要重新引入未清理的长期 Git stash。

固定周期为 macOS `:00`、Windows `:02`、服务器 OpenClaw 源采集 `:05`、总账发布 `:10`。总账任务保留 OpenClaw 运行态账本和服务器 Codex 历史账本，再运行 `python3 scripts/update_data.py token-usage`；`git pull` 单次默认 120 秒超时，遇到并发 Git 更新等瞬时失败时最多尝试 3 次。

2026-07-28 11:10 的总账发布曾与另一条 Git 更新并发，`git pull` 因 `cannot lock ref 'refs/remotes/origin/main'` 退出，导致已经上报到 `origin/main` 的 macOS 源账本没有进入线上总账。11:28 使用原 cron 锁手动补跑后，总账更新为 `11:28`，Codex macOS 来源时间更新为 `11:00`；随后为拉取步骤增加有限重试，避免一次引用锁竞争漏掉整小时发布。

2026-07-02 已部署 Token 来源卡范围口径修正：

```text
deployed commit: 5ff48a9 Merge token source range display fix
changes: Token 来源卡恢复卡片样式；Dash 缓存版本提升到 styles.css?v=73、app.js?v=60；来源卡按当前 1d / 7d / 30d / all 范围聚合；本机来源显示为 Codex Windows，后续 macOS 采集端可显示为 Codex macOS
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260702-111659-before-token-source-range
verification: python3 scripts/update_data.py token-usage ok；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=73 200；https://dash.maxnow.cn/app.js?v=60 200；https://dash.maxnow.cn/data/token-usage.json 200；线上 token-usage 有 46 个 day 写入 bySource；线上 1d 来源为 Codex Windows 36M，7d 来源为 Codex Windows 79M / OpenClaw 8.0M / Codex server 614K
```

2026-07-02 已部署 Token 来源费用并列面板：

```text
deployed commit: 79ba56f Merge token source inline panel
changes: Token 页将来源费用移动到和模型占比、调用消耗同一行；删除独占横向说明条；说明收敛为来源面板底部短中文提示；Dash 缓存版本提升到 styles.css?v=74、app.js?v=61
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260702-113616-before-token-inline-panel
verification: python3 scripts/update_data.py token-usage ok；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn/styles.css?v=74 200；https://dash.maxnow.cn/app.js?v=61 200；本地浏览器验证 Token 三个 detail 面板同顶同高、无横向溢出
```

2026-07-02 已修正顶栏 `OpenClaw 异常` 误报：

```text
deployed commit: d3aeae3 Treat recovered sync logs as clear
changes: system-status 将 codex-server/ricky 等运行态数据纳入 deploy 白名单；忽略 Python __pycache__；failure-log 只按每个日志最新 ok/fail 结果判断，旧 weather TLS 超时后续成功后不再持续告警；runtime 将 system-status 放在运行态同步末尾执行
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260702-114519-before-openclaw-status-false-alarm
verification: python3 scripts/update_data.py runtime ok；python3 scripts/check.py ok；线上 dashboard automation.status=正常，summary=nginx Active；cert 73d；deploy v1.0.0.00；CPU 0%；disk 62%；memory 50%
```

2026-07-02 已部署全局主题色 hover：

```text
deployed commit: e41223e Merge global themed hover states
changes: Dash 大模块和内部模块统一使用主题色 hover；大模块按自身主题色，内部条目优先按 data-tone / 模型来源语义色；Token 来源卡、模型卡、调用卡和 Home / 云服务 / 豆奶 / 同行记模块保持一致；Dash 缓存版本提升到 styles.css?v=79、app.js?v=66
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=79 200；https://dash.maxnow.cn/app.js?v=66 200；本地浏览器验证 Home / Token / 云服务 / 豆奶 / 同行记桌面和移动端无横向溢出，抽样 hover 使用对应主题色
```

2026-07-02 已移除顶栏系统自动化重复状态：

```text
deployed commit: 7566242 Merge duplicate automation badge removal
changes: 删除 Dash 顶栏右侧 `系统自动化 正常` badge；保留 Home 首屏“系统自动化”状态卡作为唯一健康状态入口；Dash 缓存版本提升到 app.js?v=67
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/app.js?v=67 200；线上 dash/index.html 和 dash/app.js 确认无 operator-status 残留
```

2026-07-02 已压缩 Home 当前主线模块：

```text
deployed commit: 9e015ee Merge compact home mainline panel
changes: Home “当前主线”模块在桌面端改为标题和内容同一行的紧凑状态条；减少只有一条主线时的大面积空白；同步收紧待推进条目的垂直留白；Dash 缓存版本提升到 styles.css?v=80
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=80 200；本地浏览器测量桌面 #focus 高度约 101px，页面无横向溢出
```

2026-07-02 已修正 Home hover 主题色优先级：

```text
deployed commit: a72cc8b Merge home hover theme fix
changes: Home 指标卡 hover 不再被 status-strip 通用规则覆盖；待推进 / Token / 系统自动化分别使用橙色 / 紫色 / 绿色；天气卡按天气语义色 hover，时间卡使用橙色；Dash 缓存版本提升到 styles.css?v=81
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=81 200；本地浏览器抽样确认天气、时间、待推进、Token、系统自动化、wiki、豆奶、近期 Token 均使用对应主题色 hover
```

2026-07-02 已部署侧边栏 Token 范围口径同步：

```text
deployed commit: 4883cea Merge sidebar token range sync
changes: 侧边栏 Token 摘要增加范围前缀；Token 页切换 1d / 7d / 30d / all 时同步当前范围；其他页面默认显示 7d 摘要；Dash 缓存版本提升到 app.js?v=68
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/app.js?v=68 200；本地浏览器验证 Token 页 1d 显示 1d 86M，切换 7d 后侧边栏与主卡同步，回 Home 显示 7d 摘要
```

2026-07-02 已部署 Home / 同行记轻量交互整理：

```text
deployed commit: 7472f26 Remove wiki todo item links
changes: Last-30 条目改为整卡跳转并展示来源 / 置信度摘要；侧边栏豆奶和 Token 改回描述文案；同行记地图铺满地图卡宽度；Personal Wiki 近期待办移除逐条“打开”链接且卡片不跳转
dash styles version: styles.css?v=83
dash app version: app.js?v=71
verification: git pull --ff-only origin main ok；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=83 200；https://dash.maxnow.cn/app.js?v=71 200；https://blog.maxnow.cn 200
```

2026-07-02 已部署生活 tab 和吃啥随机选择器：

```text
deployed commit: 7a8a26f Keep existing life foods when wiki source is unavailable
feature commits: ff52586 Add life food picker；7a8a26f Keep existing life foods when wiki source is unavailable
changes: Dash 左侧导航新增“生活”tab；新增“吃啥”随机选择器、personal-wiki 菜品同步脚本和 dash/data/life-foods.*；吃啥结果区使用真实纵向滚动动画，数量为多个时上下叠放独立滚轮；脚本在服务器读不到 personal-wiki 源文件时保留现有 life-foods 缓存，避免 runtime 失败。
dash styles version: styles.css?v=86
dash app version: app.js?v=76
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260702-231615-before-life-food-picker
runtime data stash before deploy: before-life-food-picker-runtime-data
verification: git pull --ff-only origin main ok；python3 scripts/update_data.py runtime ok（life-foods 使用现有缓存，gh api 404 已降级为 warn）；python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/styles.css?v=86 200；https://dash.maxnow.cn/app.js?v=76 200；https://dash.maxnow.cn/data/life-foods.json 200；https://blog.maxnow.cn 200
```

2026-07-08 已部署 Dash 首屏加载优化：

```text
deployed commit: b0592ef Refresh project meta
feature commit: 03fda7c Optimize dash initial load
changes: Dash 首屏移除 data/*.js wrapper 同步加载，只保留 app.js?v=96；Home 先渲染核心小数据，Token / Ricky / Life / Leaflet 按视图加载；JSON fetch 改为正常 URL + cache:no-cache。
nginx changes: dash server block 启用 gzip；静态 css/js/png 设置 private, max-age=3600；/data/ 设置 private, max-age=60, must-revalidate。
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260708-124622-before-fast-load
nginx config backup before reload: /etc/nginx/sites-available/maxnow-dashboard.bak-20260708-fast-load
verification: python3 scripts/check.py ok；本地 Chrome headless 可执行并渲染 Token 热力格；服务器 nginx -t ok；reload ok；https://dash.maxnow.cn 200；线上 index 只引用 app.js?v=96；app.js?v=96 gzip 约 30KB；token-usage.json gzip 约 33KB；响应头确认 Cache-Control 和 Content-Encoding 生效。
```

2026-07-10 已部署 Today Status 时间轴和 Home 版本更新布局修复：

```text
deployed commit: 008ed5a Merge version update layout fixes
changes: 修复 Today Status 当前时间与进度条重叠；将“最近更新”改名为“版本更新”并移到外部输入下方；Dash 样式缓存版本提升到 styles.css?v=122；MaxNow 版本提升到 1.0.0.49。
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260710-093053-before-version-update
runtime data stash before deploy: before-version-update-deploy-20260710-093053
runtime preservation: 恢复 ai-news、dashboard、豆奶、Last-30、市场、OpenClaw、Codex Server、Ricky、Token 和 Wiki Todo 运行数据；重新生成 project-meta；Codex Server 账本保持 11 次会话和 4,993,467 Token。
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；nginx active；https://dash.maxnow.cn 200；https://blog.maxnow.cn 200；线上 VERSION 1.0.0.49；styles.css?v=122 已生效。
```

2026-07-10 已部署 Home 项目状态可信度修复：

```text
deployed commit: eade306 Fix Home project status freshness
changes: ROADMAP 生成状态从 dashboard.* 拆到独立 project-status.*；新增来源时间、生成时间、7 天过期阈值和内容指纹；过期状态不再驱动 Today Status；scripts/check.py 拒绝 Done 或与 ROADMAP 不一致的事项
dash styles version: styles.css?v=123
dash app version: app.js?v=108
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260710-104139-before-home-project-status
runtime preservation: 恢复 ai-news、dashboard、豆奶、Last-30、市场、Ricky 和 Wiki Todo；从 dashboard 运行态移除旧 mainlines/actions 后重生成 wrapper；重新生成 project-meta
verification: python3 scripts/check.py ok；nginx -t ok；reload ok；https://dash.maxnow.cn 200；https://dash.maxnow.cn/data/project-status.json 200；线上 VERSION 1.0.0.51；待推进为访问保护、数据健康闭环、前端自动测试
```

2026-07-10 已部署 Token 活跃时长和固定小时周期：

```text
deployed commit: cacd002 Update macOS Codex token usage
feature commit: 178bbd0 Add token runtime and fixed reporting cycle
changes: Codex 账本新增 task_complete.duration_ms 活跃时长；固定周期为 macOS :00、Windows :02、服务器源采集 :05、总账发布 :10；本机 Git 增加低速和 SSH keepalive 边界；Token 页新增 Codex 时长并修复 390px 图表横向溢出
dash styles version: styles.css?v=124
dash app version: app.js?v=109
runtime data backup before deploy: /home/ubuntu/maxnow-deploy-backups/20260710-115834-before-token-runtime
root crontab backup: /home/ubuntu/maxnow-deploy-backups/20260710-115913-root-crontab-before-token-cycle
ubuntu crontab backup: /home/ubuntu/maxnow-deploy-backups/20260710-115913-ubuntu-crontab-before-token-cycle
runtime preservation: 恢复 dashboard、AI、Last-30、Wiki、市场、同行记、生活、豆奶、OpenClaw 和 Codex Server 运行态数据；重新生成 project-meta 和 token-usage
verification: macOS launchd StartCalendarInterval Minute=0、首次运行 exit 0；root :05 / ubuntu :10 cron 生效且旧 Token cron 已移除；OpenClaw 373 runs、Codex Server 11 sessions；总账 activeSeconds=226868、completedTurns=3738；python3 scripts/check.py ok；nginx -t ok；https://dash.maxnow.cn 200；线上 v1.0.0.52、1d Codex 时长 20m、无横向溢出
```

2026-07-10 已部署中文 AI 前沿简报：

```text
deployed commit: 538dc40 Update Codex usage data
feature commit: 1cde610 feat: turn Last-30 into AI frontier brief
changes: Home “外部输入”改为“AI 前沿”，固定展示“最新发布 / 本周前沿 / 近 30 天关键进展”；页面只显示中文事实标题、具体变化、来源和日期，过滤客户案例、纯 SDK 版本和“关注它”等套话。
runtime data backup before deploy: /tmp/maxnow-pre-ai-frontier-20260710-223503
runtime data stash before deploy: pre-ai-frontier-deploy-20260710-223503
runtime preservation: 只恢复 dashboard、豆奶、行情、同行记和 Wiki Todo；不恢复旧 ai-news、last-30、project-meta，随后重新生成 AI 前沿与项目元信息。
verification: python3 scripts/sync_ai_last30.py ok（1 个免费源部分失败）；python3 scripts/update_data.py project-meta ok；python3 scripts/check.py ok；nginx -t ok；线上目录包含“AI 前沿”，最新发布为 GPT-5.6、ChatGPT Work、GPT-Live，禁用套话检查为 false。
```

2026-07-10 已部署 Today Status 倒序时间轴与节点对齐修复：

```text
deployed commit: 1249e0f fix: reverse Today status timeline
changes: 时间轴改为上方 24:00、下方 00:00，当前时间点和已过时间填充从下向上推进；右侧信号节点中心与各行首行文字中心对齐；缓存提升到 styles.css?v=129 / app.js?v=111，版本提升到 1.0.3.02。
runtime data backup before deploy: /tmp/maxnow-pre-today-axis-20260710-225813
runtime data stash before deploy: pre-today-axis-20260710-225813
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: python3 scripts/check.py ok；Today axis 回归校验 ok；nginx -t ok；线上源文件确认顶部 24:00、底部 00:00、向上填充和倒序 marker 均已生效。
```

2026-07-10 已部署 AI 前沿栏头精简：

```text
deployed commit: ca6fa87 fix: simplify AI frontier headings
changes: 三栏只保留蓝色时间范围“最近 3 天 / 本周 / 近 30 天”，删除重复的黑色栏目名和栏目简介；缓存提升到 styles.css?v=130 / app.js?v=112，版本提升到 1.0.3.03。
runtime data backup before deploy: /tmp/maxnow-pre-ai-headings-20260710-231228
runtime data stash before deploy: pre-ai-headings-20260710-231228
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: python3 scripts/check.py ok；nginx -t ok；线上源文件确认三个蓝色时间标签均存在，冗余栏目名和栏目简介均不存在。
```

2026-07-10 已部署 Today Status 圆形日进度：

```text
deployed commit: a32a0ed feat: replace Today axis with progress ring
changes: 用青色 24 小时圆形进度环替换竖向时间轴，环内显示今天已过去的整数百分比，当前时间显示在环外；桌面 / 窄屏圆环分别为 112px / 96px；缓存提升到 styles.css?v=131 / app.js?v=113，版本提升到 1.0.3.04。
runtime data backup before deploy: /tmp/maxnow-pre-today-ring-20260710-232018
runtime data stash before deploy: pre-today-ring-20260710-232018
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: python3 scripts/check.py ok；nginx -t ok；线上源文件确认圆环、环内百分比、环外时间均存在，旧竖轴代码已移除。
```

2026-07-10 已部署全部非首页页面统一视觉：

```text
deployed commit: 18c8c67 feat: unify secondary tab styling
changes: 豆奶、Token、云服务、生活和同行记统一使用 secondary-view / secondary-page-head；共用顶部 4px 主题线、轻色渐变白底、圆角、阴影、hover / focus 和状态 pill，各页保留自己的语义色；缓存提升到 styles.css?v=132，版本提升到 1.0.4.00。
runtime data backup before deploy: /tmp/maxnow-pre-secondary-style-20260710-233245
runtime data stash before deploy: pre-secondary-style-20260710-233245
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: 五页桌面并列卡同顶同底；390px 窄屏全部单列且 overflow=0；python3 scripts/check.py ok；nginx -t ok；线上源文件确认五个 secondary view / page head 均存在，Home 未继承该外壳。
```

2026-07-10 已部署 Today Status 留白与响应式分区修复：

```text
deployed commit: 889d065 fix: space Today status signals
changes: 将“自动生成”移回 Today Status 标识旁；圆环列扩为 140px，与四条等高信号保留 30px；当前时间改为环下独立 pill；1500px 及以下让天气与日历整组换到状态卡下方；缓存提升到 styles.css?v=133，版本提升到 1.0.4.01。
runtime data backup before deploy: /tmp/maxnow-pre-today-spacing-20260710-235037
runtime data stash before deploy: pre-today-spacing-20260710-235037
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: 2048px 下圆环与信号列间距 30px、四行高度一致且无重叠；1366px 下状态文案宽度 626px、天气与日历下移；390px 窄屏 overflow=0；python3 scripts/check.py ok；nginx -t ok；线上源文件确认 v133、summary-kicker、140px 圆环列和四条等分行均存在。
```

2026-07-11 已部署 Today Status 圆环居中与信号首行对齐：

```text
deployed commit: e89cb2a fix: center Today status ring
changes: 1501px 以上使用左文案 / 140px 圆环 / 右信号三列，左右区域等宽以保证圆环位于状态卡内容区正中央；彩色节点改为第一行网格项，与标签和主值对齐；缓存提升到 styles.css?v=134，版本提升到 1.0.4.02。
runtime data backup before deploy: /tmp/maxnow-pre-center-ring-20260711-001014
runtime data stash before deploy: pre-center-ring-20260711-001014
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: 2048px 下圆环中心与状态卡中心误差小于 0.001px，四行标签与主值基线最大误差约 0.09px；1366px / 390px 无横向溢出；python3 scripts/check.py ok；nginx -t ok；线上源文件确认 v134、等宽三列和第一行节点规则均存在。
```

2026-07-11 已部署全部 tab 卡片顶部彩条移除：

```text
deployed commit: ce4ea10 style: remove card top accent bars
changes: Home、豆奶、Token、云服务、生活和同行记的页头卡、摘要卡、普通面板、图表卡与统计卡统一取消顶部 4px 彩色或渐变强调线；保留文字、数值、图标、状态点、pill、边框反馈和轻背景中的语义色；缓存提升到 styles.css?v=135，版本提升到 1.0.4.03。
runtime data backup before deploy: /tmp/maxnow-pre-clean-cards-20260711-002837
runtime data stash before deploy: pre-clean-cards-20260711-002837
runtime preservation: 拉取代码前完整备份并暂存 dash/data，拉取后恢复全部运行数据，再重新生成 project-meta。
verification: 2048px 与 390px 下逐页检查 6 个 tab，卡片顶部彩条计数均为 0、横向溢出均为 0、控制台无报错；python3 scripts/check.py ok；nginx -t ok；线上源文件确认 v135 且旧顶条选择器均不存在。
```

2026-07-15 已部署数据失败与新鲜度闭环：

```text
deployed commit: bad3b3b Avoid deployment bytecode artifacts
changes: 10 个 Owner 可见数据源统一区分已同步、暂无记录、读取失败、数据过期和尚未同步；关键自动化连续 3 次失败时进入异常；最近成功日志可清除历史失败；检查脚本不再生成 Python 字节码产物；版本提升到 1.0.4.08。
runtime data backups before deploy: /home/ubuntu/maxnow-deploy-backups/20260715-171334-before-data-health；/home/ubuntu/maxnow-deploy-backups/20260715-171558-before-data-health-recovery-fix
runtime preservation: 拉取代码前备份并暂存 dash/data，拉取后恢复运行数据，再执行 runtime 生成和一致性检查。
verification: python3 scripts/update_data.py runtime ok；python3 scripts/check.py ok；nginx -t 与 reload ok；automation-failures 为 Clear；data-health 为 9/10 正常，Life 数据因 personal-wiki 源读取 404 保留旧缓存并显示数据过期，系统总状态因此为“注意”。
```

刷新 Home 天气卡：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/update_data.py weather
python3 scripts/check.py
```

天气卡读取 `dash/data/dashboard.json.weather`，由 `scripts/sync_weather.py` 写入并同步生成 `dash/data/dashboard.js`。当前位置固定为北京市海淀区，坐标约 `39.96, 116.30`。前端只读本地数据，不直接请求天气接口。

刷新 Home 市场涨幅卡：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/update_data.py market-indices
python3 scripts/check.py
```

市场涨幅卡读取 `dash/data/market-indices.json`，由 `scripts/sync_market_indices.py` 写入并同步生成 `dash/data/market-indices.js`。当前指数为纳指100、标普500、上证指数、深证成指和创业板指；脚本保存点位、昨收、涨跌幅和压缩后的 1 日分钟走势点。前端只读本地数据，不直接请求第三方行情接口。

刷新中文 AI 前沿简报和 Last-30：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/update_data.py ai-last30
python3 scripts/check.py
```

当前免费源包括官方 RSS / 博客、GitHub releases、Hacker News、GDELT 和 arXiv 等。免费源偶发超时或限流时，脚本会记录部分失败并保留其他结果；X / Twitter 暂不作为基础来源。

2026-06-23 已用 `ubuntu` 用户 crontab 接入 AI Last-30 免费外部信号同步，标记块为 `MAXNOW-AI-LAST30-SYNC`：

```cron
0 0 * * * cd /var/www/maxnow-dashboard && /usr/bin/flock -n /tmp/maxnow-ai-last30.lock /bin/bash -lc 'set -o pipefail; echo "[$(date -Is)] maxnow ai-last30 sync start"; python3 scripts/update_data.py ai-last30; echo "[$(date -Is)] maxnow ai-last30 sync ok"' >> /var/www/maxnow-dashboard/logs/ai-last30.log 2>&1
```

该任务每天服务器本地时间 00:00 刷新 `dash/data/ai-news.*` 和 `dash/data/last-30.*`。脚本只使用免费公开源，本身不调用模型、不消耗 token。输出固定分为“最新发布 / 本周前沿 / 近 30 天关键进展”，以中文事实标题和具体变化为展示口径；同一事件跨栏去重，客户案例、泛采用、纯 SDK 版本号和关键词关注套话不得占据前沿位置。

刷新 MaxNow 版本号和最近更新模块：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/update_data.py project-meta
python3 scripts/check.py
```

版本号由仓库根目录 `VERSION` 手动维护，格式为 `x.x.x.xx`，例如 `1.0.0.00`。`scripts/sync_project_meta.py` 会读取 `VERSION`、Git 状态和 `UPDATE_LOG.md`，生成 `dash/data/project-meta.json` / `dash/data/project-meta.js`。

版本提升规则：

- 小 UI / 文案 / 布局调整：升最后两位，例如 `1.0.0.00` -> `1.0.0.01`。
- 新增页面能力 / 新数据源 / 新自动化：升最后两位。
- 重要功能模块稳定落地：升 patch，并把最后两位归零，例如 `1.0.0.12` -> `1.0.1.00`。
- 大版本阶段切换：升 minor 或 major，并重置后续位。
- 每次完成 Owner 可见或运维相关改动后，都要同步更新 `VERSION` 并运行 `python scripts/update_data.py project-meta`。

刷新 OpenClaw Token 用量账本：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/update_data.py openclaw-usage
python3 scripts/check.py
```

`scripts/sync_openclaw_usage.py` 只读 `/root/.openclaw/agents/main/sessions/*.trajectory.jsonl`、cron runs 和 sessions 元数据，生成 `dash/data/openclaw-usage.json` / `dash/data/openclaw-usage.js`。它按 Asia/Shanghai 日期聚合 input / output / cacheRead / total token，并用 OpenRouter 模型价格生成 `openrouter-equivalent` 费用估算。该费用不是真实供应商账单。默认采集长期窗口，Token 页面再切分 1d / 7d / 30d / all。

OpenClaw trajectory 位于 `/root/.openclaw`，普通 `ubuntu` 用户不能读取，因此由 root 的 `MAXNOW-TOKEN-SOURCE-REFRESH` 每小时 `:05` 与 Codex server 一起刷新；任务结束后恢复前端数据文件归属：

```cron
# BEGIN MAXNOW-TOKEN-SOURCE-REFRESH
5 * * * * cd /var/www/maxnow-dashboard && /usr/bin/flock -n /tmp/maxnow-token-source-refresh.lock /bin/bash scripts/refresh_token_sources_on_server.sh >> /var/www/maxnow-dashboard/logs/token-source-refresh.log 2>&1
# END MAXNOW-TOKEN-SOURCE-REFRESH
```

2026-07-07 修复：线上 `openclaw-usage.*` 曾被仓库空基线覆盖，导致 Token 页只剩 Codex 来源。已用 root 重新运行 `python3 scripts/update_data.py openclaw-usage`，恢复 346 个 OpenClaw runs，并加固本机 Codex 上报脚本的服务器合并逻辑：空运行时备份不会覆盖非空账本，OpenClaw 为空时会优先用 `/root/.openclaw` 刷新源账本。

2026-07-05 复查：`logs/openclaw-usage.log` 显示 2026-07-03、2026-07-04、2026-07-05 均完成 `maxnow openclaw usage sync ok`，线上 `dash/data/openclaw-usage.json` 已更新到 2026-07-05 00:20。

刷新 MaxNow 的系统状态缓存：

```bash
cd /var/www/maxnow-dashboard
python3 scripts/sync_system_status.py
python3 scripts/check.py
```

`scripts/sync_system_status.py` 只更新 `dash/data/dashboard.json` / `dash/data/dashboard.js` 中的 `automation` 和 `system` 字段，用来展示 nginx、HTTPS、证书到期、腾讯云位置、计费/有效期、git commit、最近拉取、wiki-todos 同步、定时任务、失败日志、CPU、磁盘、内存和 uptime。它不应该覆盖 `dashboard.today`、日常记录或独立的 `project-status.*`。

在腾讯云服务器上，它还会通过 metadata 服务读取：

```bash
curl http://metadata.tencentyun.com/latest/meta-data/instance-id
curl http://metadata.tencentyun.com/latest/meta-data/public-ipv4
curl http://metadata.tencentyun.com/latest/meta-data/placement/region
curl http://metadata.tencentyun.com/latest/meta-data/placement/zone
curl http://metadata.tencentyun.com/latest/meta-data/payment/charge-type
curl http://metadata.tencentyun.com/latest/meta-data/payment/termination-time
curl http://metadata.tencentyun.com/latest/meta-data/payment/create-time
```

当前服务器可读到：`ap-singapore` / `ap-singapore-2`，实例 `ins-2814k2h0`，按量计费 `POSTPAID_BY_HOUR`，`termination-time=null`，因此没有固定包年包月到期日。

证书到期由脚本直接检查 `https://dash.maxnow.cn` 的 TLS 证书。最近拉取时间来自 `.git/FETCH_HEAD` 的修改时间。

## 服务器资源清理记录

2026-07-05 已处理一次磁盘和内存占用排查：

- 根盘清理前约 `25G / 40G`，使用率约 66%；清理后约 `21G / 40G`，使用率约 56%。
- `lighthouse-chromium.service` 曾以 `Restart=always` 每 3 秒失败重启，24 小时内产生大量 journal。失败原因是该服务使用 `/root/.openclaw/browser-existing-session` 作为 Chromium profile，但已有 OpenClaw Chromium 会话持有 `SingletonLock`。
- 已执行 `sudo systemctl stop lighthouse-chromium.service` 和 `sudo systemctl disable lighthouse-chromium.service`，复查状态为 `disabled` / `inactive`。
- 已用 `sudo journalctl --vacuum-size=300M` 将 systemd journal 从约 2.8G 降到约 264M。
- 已清理 apt cache、npm cache、pnpm metadata cache，并删除 Playwright 中未被当前进程使用的 `ffmpeg-1011` 和 `chromium_headless_shell-1208`。
- 已保留 `/root/.cache/ms-playwright/chromium-1208`，因为当前 OpenClaw Chromium 进程仍从该目录运行；不要在未安排 OpenClaw 浏览器维护窗口时删除它。

后续如果确实需要恢复 `lighthouse-chromium.service`，应先确认 9222 端口和 Chromium profile 归属，只保留一个浏览器 owner，或给该 service 配置独立 `--user-data-dir`，避免再次与 OpenClaw 浏览器会话争用同一个 profile。

2026-07-06 已修复一次豆奶自动化 Playwright 浏览器缺失：

- 现象：09:00 豆奶签到和 00:05 traffic closeout 均报 `BrowserType.launch: Executable doesn't exist`，路径指向 `/root/.cache/ms-playwright/chromium_headless_shell-1208/...`；`dash/data/dounai_checkin.json` 的 `updatedAt` 会变化，但 `today`、账号快照和真实流量仍停在旧日期，并可能出现 `stale` / `last_error`。
- 原因：清理服务器缓存后只保留了 `/root/.cache/ms-playwright/chromium-1208`，但当前 Python Playwright 1.58.0 的脚本启动 headless Chromium 时需要 `chromium_headless_shell-1208`。
- 修复：以 root 执行 `python3 -m playwright install chromium`，补齐 `/root/.cache/ms-playwright/chromium_headless_shell-1208` 和 `/root/.cache/ms-playwright/ffmpeg-1011`，再用 `sync_playwright().chromium.launch(headless=True)` 做 smoke test。
- 补数：使用 `/root/.openclaw/daily_checkin.sh` 手动补跑签到和 MaxNow 数据同步；该脚本不发微信通知。不要为了补数直接运行 `/root/.openclaw/dounai_cron.sh`，因为它会向 WeChat 发送签到通知。
- 日结：补签后可运行 `python3 /root/.openclaw/gen_checkin_data.py --traffic-only --exclude-today`，让真实流量历史继续排除当天不完整数据。
- 清理规则：以后清理 Playwright 缓存前，先用 `python3 -m playwright --version` 和一次 headless launch smoke test 确认当前脚本需要的浏览器目录；不要只凭目录名判断 `chromium_headless_shell-*` 可删除。

2026-06-18 已用 `ubuntu` 用户 crontab 接入 dashboard 数据同步，标记块为 `MAXNOW-DASHBOARD-SYNC`：

```cron
*/10 * * * * cd /var/www/maxnow-dashboard && /usr/bin/flock -n /tmp/maxnow-dashboard-sync.lock /bin/bash -lc 'set -o pipefail; echo "[$(date -Is)] maxnow dashboard sync start"; python3 scripts/update_data.py runtime; echo "[$(date -Is)] maxnow dashboard sync ok"' >> /var/www/maxnow-dashboard/logs/maxnow-sync.log 2>&1
```

该任务会通过 `runtime` 一并刷新 wiki-todos、Ricky 旅行记录、生活页吃啥候选、北京市海淀区天气、系统状态和项目元信息。

查看当前 crontab：

```bash
crontab -l
```

失败日志目前按以下位置检测：

```text
/var/www/maxnow-dashboard/logs/ai-last30.log
/var/www/maxnow-dashboard/logs/wiki-todos.log
/var/www/maxnow-dashboard/logs/weather.log
/var/www/maxnow-dashboard/logs/market-indices.log
/var/www/maxnow-dashboard/logs/system-status.log
/var/www/maxnow-dashboard/logs/maxnow-sync.log
```

`scripts/sync_system_status.py` 会从这些日志以及 `token-source-refresh.log` / `token-usage-refresh.log` 中识别成对的 `start` / `ok` 记录。Dashboard runtime、AI Last-30、Token sources 或 Token ledger 任一任务连续 3 次没有成功结束时，Home 系统自动化状态变为异常，并在“连续失败”项显示任务名和次数。`scripts/update_data.py` 的子同步失败后会补跑一次系统状态采集，让连续失败在故障轮次内写入 Dashboard；最近一次仍可能正在执行且没有明确错误的 20 分钟内未闭合记录不计入连续失败，避免瞬时误报。

同一状态采集还会读取 11 个 Owner 可见数据源的最后成功时间，输出已同步、暂无记录、读取失败、数据过期、需要重新登录或尚未同步。前端 JSON 请求失败属于浏览器侧状态，会继续展示浏览器保存的最后成功数据；服务器文件读取失败则进入 `data-health` 系统状态。

如果只想预览将采集到的状态，不写文件：

```bash
python3 scripts/sync_system_status.py --dry-run
```

注意：运行同步脚本会改写 `dash/data/wiki-todos.*` 或 `dash/data/dashboard.*`。如果只是验证能力而不想保留工作区改动，可以执行：

```bash
git checkout -- dash/data/wiki-todos.json dash/data/wiki-todos.js dash/data/dashboard.json dash/data/dashboard.js
```

## 已停用：豆奶签到与流量数据同步

豆奶签到由 Owner 手动完成；服务器不再运行定时签到、签到预检或验证码提醒。root/OpenClaw 侧只维护只读流量日结和数据生成：

```bash
sudo crontab -l
sudo tail -120 /root/.openclaw/checkin.log
sudo tail -120 /root/.openclaw/traffic_closeout.log
sudo python3 /root/.openclaw/gen_checkin_data.py
sudo python3 /root/.openclaw/gen_checkin_data.py --traffic-only --include-account --include-manual-checkin --exclude-today
```

日常预期：

- Owner 手动签到；`/root/.openclaw/dounai_cron.sh` 和 `dounai_checkin.py` 不在 crontab 中运行。
- `gen_checkin_data.py` 优先以线上部署文件作为 Owner 可见的 last-good 基线，避免旧 OpenClaw 工作区反向覆盖较新的线上记录；从 `/user/record` GET-only 回读最新手动签到变更并幂等合并。
- 同一份结果同时写入 `/root/MaxNow/dash/data/dounai_checkin.json` 和 `/var/www/maxnow-dashboard/dash/data/dounai_checkin.json`。
- `gen_checkin_data.py` 还会抓取豆奶用户面板上的剩余流量和有效期，写入 `account` 字段，并维护最近 60 天 `account_history`；如果抓取失败，会尽量保留上一份 `account` 和 `account_history`，并标记 `stale` / `last_error`。
- root crontab 只保留一个豆奶任务：00:05 的 `MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT` 运行 `gen_checkin_data.py --traffic-only --include-account --include-manual-checkin --exclude-today`，只读回读手动签到变更、账号余量和昨天及更早的真实流量使用量。
- 线上 `dash.maxnow.cn` 读取 `/var/www/maxnow-dashboard/dash/data/dounai_checkin.json`。

2026-09-08 豆奶站点新增登录计算验证码，并在签到页增加独立的 `checkin_captcha_code`。当前运行边界：

- 登录 Cookie 失效时，可用服务器既有 `dounai_creds.json` 配合一次人工确认的登录验证码刷新；账号、密码、Cookie 和验证码不得写入仓库、日志或聊天。
- `gen_checkin_data.py` 必须把 HTTP 401 / 403、登录页标题、非 200 状态、0 条日用量以及账号余量 / 有效期关键字段缺失视为失败。失败时保留上次 `traffic_usage` / `traffic_usage_history` 或完整账号快照，写入安全的 `stale / last_error`，并保留上次成功时间；不得用空账号字段推进伪成功状态。
- `dounai_checkin.py` 在页面存在 `checkin_captcha_code` 时必须在签到 POST 前停止。不要重复手工调用签到接口；站点会限制验证码尝试次数。
- 09:00 `MAXNOW-DOUNAL-CHECKIN` cron 已移除；服务器不再运行 `/root/.openclaw/dounai_cron.sh`，也不发送验证码提醒。变更前 root crontab 备份为 `/root/.openclaw/root-crontab-20260908-manual-checkin.bak`。
- 00:05 的组合参数仍为只读并可无人值守运行。账号页不再显示有效期时，从标准 `subscription-userinfo` 的 `expire` 读取账号到期时间；VIP 到期时间仅在发现晚于上次账号快照的手动签到记录时按该次 VIP 延长小时幂等推进。2026-09-08 已补抓 9 月 4–7 日，并回读当天手动签到记录。
- `/root/.openclaw/dounai_auth.json` 与 `dounai_creds.json` 固定为 `root:root 0600`；`dounai_checkin.py` 与 `gen_checkin_data.py` 固定为 `root:root 0700`。

2026-07-21 已把账号余量和日均可用预算切换为字节级精确口径：

- `/root/.openclaw/gen_checkin_data.py` 先从用户面板已有的“查看地址”入口读取专属订阅，再只读取标准 `subscription-userinfo` header 的 `total / upload / download`；`remaining_flow_bytes = total - upload - download`，`remaining_flow_mb` 和 `daily_available_mb` 均从该精确值换算。
- 生成数据成功时写入 `remaining_flow_precision: byte` 和 `source: dounai.pro/subscription-userinfo`；订阅地址、查询参数和令牌不写入数据文件或日志。响应头不可用时保留原用户面板解析作为降级，并标记 `remaining_flow_precision: rounded-label`。
- `account_history` 从 2026-07-21 起同步保存 `remaining_flow_bytes` 和精度标记；此前只有两位 TB / GB 标签的历史点保持原样，不伪造精确历史。
- 正式脚本备份：`/root/.openclaw/gen_checkin_data.py.bak-20260721-precise-traffic`；首次刷新前数据备份：`/tmp/dounai_checkin-before-precise-20260721.json`。
- 首次线上验证得到 `remaining_flow_precision=byte`，`remaining_flow_bytes=1368690004659`，`daily_available_mb=4563.93`（约 `4.46 GB/d`），两份输出均成功写入并通过 `python3 scripts/check.py`。

2026-07-26 已把日均可用预算的时间分母切换为精确剩余时长：

- `/root/.openclaw/gen_checkin_data.py` 新增 `remaining_days_exact`，按账号快照时刻到 `effective_expires_at` 的剩余秒数除以 86400 得到。
- `daily_available_mb` 改为 `remaining_flow_mb / remaining_days_exact`；`days_remaining` 继续保留为整天摘要，但不再参与预算计算，避免签到延长有效期后连续两天整数分母相同而产生锯齿式假下降。
- `account` 和当天 `account_history` 保存同一精确时长字段；2026-07-25 及更早历史点保持原口径，不回填伪造的精确时长。

2026-07-05 已做只读调研并接入直接流量使用抓取，确认当前数据边界：

- `records` 保存签到奖励记录，当前线上有 61 天。
- `account_history` 从 2026-06-21 开始保存账号余量快照，截至 2026-07-05 只有 15 天，不足完整 30 天。
- 重新登录后确认豆奶用户区有 `流量日志`：`https://dounai.pro/user/trafficlog` 直接展示最近 7 天真实使用量。
- `https://dounai.pro/user/trafficlog?ajax=1` 返回近 12 小时节点活跃和节点流量占比；这个窗口不是 7 天或 30 天总量。
- 已备份 `/root/.openclaw/gen_checkin_data.py` 到 `/root/.openclaw/gen_checkin_data.py.bak-20260705-traffic-usage`，并扩展脚本写入 `traffic_usage` 和 `traffic_usage_history`。
- 2026-07-05 已再次备份 `/root/.openclaw/gen_checkin_data.py` 到 `/root/.openclaw/gen_checkin_data.py.bak-20260705-traffic-closeout`，新增 `--traffic-only --exclude-today` 模式。
- 2026-07-05 已备份 root crontab 到 `/root/.openclaw/root-crontab-20260705-traffic-closeout.bak`，并新增 `MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT`：
- 2026-07-06 手动恢复后线上 `today` 为 `2026-07-06`，`account.synced_at` 为 `2026-07-06 21:28`，`traffic_usage.synced_at` 为 `2026-07-06 21:29`，并确认 `account` / `traffic_usage` 不再带 `stale` 或 `last_error`。

```cron
# BEGIN MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT
5 0 * * * cd /root/.openclaw && /usr/bin/flock -n /tmp/maxnow-dounai-traffic-closeout.lock /bin/bash -lc 'set -o pipefail; echo "[$(date -Is)] dounai traffic closeout start"; python3 /root/.openclaw/gen_checkin_data.py --traffic-only --include-account --include-manual-checkin --exclude-today; chown ubuntu:www-data /var/www/maxnow-dashboard/dash/data/dounai_checkin.json; echo "[$(date -Is)] dounai traffic closeout ok"' >> /root/.openclaw/traffic_closeout.log 2>&1
# END MAXNOW-DOUNAI-TRAFFIC-CLOSEOUT
```

- 00:05 traffic closeout 会从 `traffic_usage.daily` 和 `traffic_usage_history` 中剔除当天，只保留昨天及更早日期；签到由 Owner 手动完成。前端实际使用量图也会排除当天。
- 账号余量差分口径只作为缺数据时的兜底估算说明；真实使用量展示优先使用 `traffic_usage_history`。

验证今天是否进入线上页面：

```bash
sudo python3 - <<'PY'
import json
from pathlib import Path
for path in [
    Path('/root/MaxNow/dash/data/dounai_checkin.json'),
    Path('/var/www/maxnow-dashboard/dash/data/dounai_checkin.json'),
]:
    data = json.loads(path.read_text(encoding='utf-8'))
    print(path, data.get('updatedAt'), data.get('today'))
PY

cd /var/www/maxnow-dashboard
python3 scripts/check.py
```

## 首次部署命令

这些命令已在服务器上执行过，记录在这里方便复现：

```bash
sudo apt-get update
sudo apt-get install -y nginx git

sudo rm -rf /var/www/maxnow-dashboard
sudo git clone --branch main https://github.com/V-ioi-V/MaxNow.git /var/www/maxnow-dashboard
sudo chown -R ubuntu:www-data /var/www/maxnow-dashboard

sudo tee /etc/nginx/sites-available/maxnow-dashboard >/dev/null <<'EOF'
server {
  server_name dash.maxnow.cn;

  root /var/www/maxnow-dashboard/dash;
  index index.html;

  gzip on;
  gzip_vary on;
  gzip_min_length 1024;
  gzip_types text/css application/javascript application/json image/svg+xml;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location ~* \.(?:css|js|png)$ {
    add_header Cache-Control "private, max-age=3600";
    try_files $uri =404;
  }

  location /data/ {
    add_header Cache-Control "private, max-age=60, must-revalidate";
  }

  listen 443 ssl;
  ssl_certificate /etc/letsencrypt/live/dash.maxnow.cn/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/dash.maxnow.cn/privkey.pem;
  include /etc/letsencrypt/options-ssl-nginx.conf;
  ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}

server {
  listen 80;
  server_name dash.maxnow.cn;
  return 301 https://$host$request_uri;
}

server {
  server_name blog.maxnow.cn;

  root /var/www/maxnow-dashboard/blog;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  listen 443 ssl;
  ssl_certificate /etc/letsencrypt/live/blog.maxnow.cn/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/blog.maxnow.cn/privkey.pem;
  include /etc/letsencrypt/options-ssl-nginx.conf;
  ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
}

server {
  listen 80;
  server_name blog.maxnow.cn;
  return 301 https://$host$request_uri;
}
EOF

sudo ln -sf /etc/nginx/sites-available/maxnow-dashboard /etc/nginx/sites-enabled/maxnow-dashboard
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl reload nginx || sudo systemctl restart nginx
```

## 更新前端页面

当 `main` 已经在 GitHub 上更新后，在服务器执行：

```bash
cd /var/www/maxnow-dashboard
git pull --ff-only origin main
python3 scripts/check.py
sudo nginx -t
sudo systemctl reload nginx
```

如果出现 Git ownership 保护错误，确认目录归属：

```bash
sudo chown -R ubuntu:www-data /var/www/maxnow-dashboard
```

## 验证命令

服务器本地检查 nginx：

```bash
sudo nginx -t
sudo systemctl status nginx --no-pager
curl -I -H 'Host: dash.maxnow.cn' http://127.0.0.1/
curl -I https://dash.maxnow.cn
curl -I https://blog.maxnow.cn
curl -I https://blog.maxnow.cn/topics.html
```

本地 Windows 检查域名：

```powershell
Invoke-WebRequest -Uri "http://dash.maxnow.cn" -UseBasicParsing
Invoke-WebRequest -Uri "https://blog.maxnow.cn" -UseBasicParsing
```

正常结果应返回 HTTP 200，页面标题为 `MaxNow`。

## 常见问题

### SSH 端口通但连接被关闭

现象：

```text
kex_exchange_identification: Connection closed by remote host
```

排查：

```powershell
Test-NetConnection 124.156.230.138 -Port 22 | Format-List
```

如果 `InterfaceAlias` 是代理 / TUN 网卡，先关闭代理或让 SSH 直连。

服务器侧检查：

```bash
sudo systemctl status ssh --no-pager
sudo journalctl -u ssh -n 100 --no-pager
sudo tail -n 100 /var/log/auth.log
```

### 域名返回 502

可能原因：

- nginx 没有安装或没有运行。
- nginx 配置没有指向 `/var/www/maxnow-dashboard/dash`。
- 域名已解析，但站点配置未启用。

检查：

```bash
sudo nginx -t
sudo systemctl status nginx --no-pager
ls -la /etc/nginx/sites-enabled
ls -la /var/www/maxnow-dashboard
```

## 后续待补

- 给定时同步补失败提醒，或让 Home 更明确展示最近一次自动同步结果。
- 做数据更新工具，让 `dash/data/*.json` 与 `.js` wrapper 自动保持一致。

## Dash 自定义登录运维

当前 nginx 配置与回滚备份：

```text
/etc/nginx/sites-available/maxnow-dashboard
/etc/nginx/sites-available/maxnow-dashboard.bak-20260710-basic-auth
/etc/nginx/sites-available/maxnow-dashboard.bak-20260710-custom-login
/etc/nginx/nginx.conf.bak-20260710-basic-auth
/etc/nginx/snippets/maxnow-security-headers.conf
/etc/nginx/snippets/maxnow-auth-locations.conf
/etc/nginx/conf.d/maxnow-auth-rate-limit.conf
/etc/nginx/.htpasswd-maxnow
/etc/maxnow-auth/session.key
/etc/systemd/system/maxnow-auth.service
```

仓库内可复现配置：

```text
dash/login.html
dash/login.js
scripts/maxnow_auth_service.py
server/maxnow-auth.service
server/maxnow-auth-rate-limit.conf
server/maxnow-auth-locations.conf
server/maxnow-dashboard.conf
```

首次安装或重新部署认证服务：

```bash
sudo install -d -o root -g www-data -m 0750 /etc/maxnow-auth
sudo openssl rand -out /etc/maxnow-auth/session.key 48
sudo chown root:www-data /etc/maxnow-auth/session.key
sudo chmod 640 /etc/maxnow-auth/session.key
sudo install -m 0644 server/maxnow-auth.service /etc/systemd/system/maxnow-auth.service
sudo install -m 0644 server/maxnow-auth-rate-limit.conf /etc/nginx/conf.d/maxnow-auth-rate-limit.conf
sudo install -m 0644 server/maxnow-auth-locations.conf /etc/nginx/snippets/maxnow-auth-locations.conf
sudo install -m 0644 server/maxnow-dashboard.conf /etc/nginx/sites-available/maxnow-dashboard
sudo systemctl daemon-reload
sudo systemctl enable --now maxnow-auth.service
sudo nginx -t && sudo systemctl reload nginx
```

已有 `/etc/maxnow-auth/session.key` 时不要重复执行 `openssl rand`，否则会让所有现有会话立即失效。认证服务每次登录都会重新读取 htpasswd，因此只轮换密码不需要重启服务。

轮换密码时使用交互输入，避免明文进入 history：

```bash
read -rsp "New MaxNow password: " password && echo
hash=$(printf %s "$password" | openssl passwd -6 -stdin)
unset password
echo "<username>:$hash" | sudo tee /etc/nginx/.htpasswd-maxnow >/dev/null
unset hash
sudo chown root:www-data /etc/nginx/.htpasswd-maxnow
sudo chmod 640 /etc/nginx/.htpasswd-maxnow
sudo nginx -t && sudo systemctl reload nginx
```

验证矩阵：

```bash
curl -I https://dash.maxnow.cn/                         # 302 -> /login
curl -I https://dash.maxnow.cn/login                    # 200
curl -I https://dash.maxnow.cn/data/dashboard.json      # 401
curl -I https://blog.maxnow.cn/                         # 200
sudo systemctl is-active maxnow-auth.service            # active
curl -I http://127.0.0.1:8765/health                    # 204
```

完整登录验证时交互输入密码，避免进入 history：

```bash
read -rsp "MaxNow password: " password && echo
curl -sS -c /tmp/maxnow-cookie -o /dev/null -w '%{http_code}\n' \
  -X POST \
  --data-urlencode 'username=maxnow' \
  --data-urlencode "password=$password" \
  --data-urlencode 'next=/' \
  https://dash.maxnow.cn/auth/login                     # 303
unset password
curl -b /tmp/maxnow-cookie -I https://dash.maxnow.cn/   # 200
rm -f /tmp/maxnow-cookie
```

需要强制退出全部设备时，重新生成会话密钥并重启认证服务：

```bash
sudo openssl rand -out /etc/maxnow-auth/session.key 48
sudo chown root:www-data /etc/maxnow-auth/session.key
sudo chmod 640 /etc/maxnow-auth/session.key
sudo systemctl restart maxnow-auth.service
```

需要验证源站无法绕过时，从可信管理机运行：

```bash
curl --resolve dash.maxnow.cn:443:124.156.230.138 -I https://dash.maxnow.cn/data/dashboard.json
```

未认证 `/data/` 仍应返回 401。紧急回滚只能恢复已知备份并先执行 `sudo nginx -t`；不要只保护首页，也不要让 `/data/` 单独公开。若认证服务异常，nginx 必须失败关闭并拒绝 Dash，不能临时绕过 `auth_request`。

2026-07-10 已部署 MaxNow 自定义登录页：

```text
deployed commit: b3451f8 Add MaxNow custom login
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260710-before-custom-login
runtime data stash: before-custom-login-runtime-data
nginx backup: /etc/nginx/sites-available/maxnow-dashboard.bak-20260710-custom-login
service: maxnow-auth.service active；127.0.0.1:8765/health 返回 204
verification: 首页未登录 302 -> /login；登录页 / 样式 / 脚本 200；未登录 auth/check 与 /data/ 401；源站直连 /data/ 401；Blog 200；无 WWW-Authenticate
full flow: 正确密码登录 303；带会话访问首页与 /data/ 均为 200；退出 303；退出后首页恢复 302
```

2026-07-10 已收紧 Token 来源更新时间卡：

```text
deployed commit: b5b2986 Compact Token update card
changes: Token 页头右侧来源更新时间卡收紧为 410px；说明文字移到四行来源时间上方；860px 以下保持单列满宽
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260710-before-token-update-card
runtime data stash: before-token-update-card-runtime-data
verification: 本地 1280px 下右卡宽 410px 且与左卡同顶同底；390px 下单列宽 362px、无横向溢出；线上 styles.css?v=126 返回 200；nginx -t 和认证服务均正常
```

2026-07-10 已修复海淀降雨被显示为阴天：

```text
deployed commit: f6714d8 Use CMA weather for Beijing
changes: 北京天气从 Open-Meteo 默认 Best Match 切换到 CMA / GRAPES；新增 precipitation / rain / showers；有降水但天气码仍为云时按雨或阵雨展示
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260710-before-cma-weather
runtime data stash: before-cma-weather-runtime-data
verification: 默认模型 14:45 返回阴、0mm；CMA 15:00 返回阵雨、1.7mm；服务器 weather 刷新后 code=80、icon=rain、temp=28°C、今日摘要雷阵雨
```

2026-07-30 20:21 使用仓库 `scripts/sync_ballet.py` 的本地归一化、ledger 校验、read model 校验和原子写入函数，手动补入 Owner 确认的 `2026-07-30 18:45–19:45` 李俊大教室软开课。写入前确认目标不存在，并把私有 `attendance-ledger.json` 与公开 `ballet.*` 备份到 `/home/ubuntu/maxnow-deploy-backups/20260730-manual-attendance-UvM4Jf`；记录使用 `manual` 稳定键，公开数据校验为累计 `4 节 / 300 分钟`、本周完成 `2 节 / 150 分钟`、2 条手工记录，课表目标课程可匹配为“已上完”，成长进度为 `4 / 10`。第一次输入因 Windows 管道编码把中文变为问号，校验发现课程类型误判后立即从上述备份完整回滚；随后改用 Unicode 转义重新写入并复验正确，错误记录未保留。全过程未读取 PHPSESSID、未访问闻道、未触发同步，也没有提交预约、排队、取消或转课。

2026-07-30 已部署课表三档高对比色阶与暖色软开课：

```text
deployed commit: d2f9600 Increase ballet timetable color contrast
version: 1.0.7.52
changes: 普通课程保持浅色；排队态改为 24% 基色 + 76% 边框色的中深实心；已预约 / 已上完改为 72% 边框色 + 28% 暖深灰的深色实心并使用暖白文字；软开课由冷灰改为浅奶咖 / 深暖棕
asset cache: styles.css?v=207
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-ballet-contrast-warm-UJ4rGq
local visual verification: 2048×1200 与 390×844 下共检查 55 张课程卡；页面和卡片内容均无横向溢出；排队示例文字对比度 7.25，深色已预约 / 已上完示例 5.70
server verification: scripts/check.py 全部通过；scripts/test_sync_ballet.py 18 项通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=207 200、Blog 200
safety: 仅修改静态样式、契约文档与版本记录；未读取 PHPSESSID、未访问闻道，也未提交预约、排队、取消或转课
```

2026-07-30 已部署训练记录分类与页面顺序调整：

```text
deployed commit: b8f7df7 Refine ballet training breakdowns
version: 1.0.7.53
changes: 无等级课程在展示级别中改用软开 / 肌肉素质 / 技术技巧等真实课型；新增授课老师分布并共用本月 / 今年 / 全部与节数 / 时间切换；本周课程表移到倒数第二，训练记录移到最后
asset cache: styles.css?v=208；app.js?v=169
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-210136-ballet-training-breakdowns
runtime data stash: predeploy-ballet-training-breakdowns-20260730-210136（部署后保留，运行时数据已恢复为未暂存改动）
local visual verification: 1585px 宽桌面下三张分布卡同顶、同底、同高且无溢出；375px 实际内容宽下三卡单列、课程表在训练记录之前、页面无横向溢出；节数与时间切换分别验证为 L1 2 节 / 3 小时、软开 2 节 / 2 小时、李俊 3 节 / 3.5 小时、王嘉豪 1 节 / 1.5 小时
server verification: scripts/check.py 全部通过；scripts/test_sync_ballet.py 18 项通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=208 200、受保护 app.js?v=169 未认证 302、Blog 200；nginx 与 maxnow-auth 均 active
safety: 仅部署静态页面、脱敏聚合和文档；未读取 PHPSESSID、未访问闻道，也未提交预约、排队、取消或转课
```

2026-07-30 已部署暖象牙芭蕾票券课程卡：

```text
deployed commit: ccbc136 Redesign ballet membership card
version: 1.0.7.54
changes: 课程卡升级为暖象牙票券、淡香槟金描边、侧边缺口和低透明芭蕾线稿；课程使用改为动态水平进度，有效天数改为动态环形进度，计划结论收敛为建议周课次、预计用完日期和预计提前天数
asset cache: styles.css?v=209；app.js?v=170
art asset: dash/assets/ballet/membership-ballerina.webp（720×1080 WebP，26,934 bytes；纯装饰，不承载动态文字或数据）
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-214043-ballet-membership-ticket
runtime data stash: predeploy-ballet-membership-ticket-20260730-214043（部署后保留，运行时数据已恢复为未暂存改动）
local visual verification: 1585px 与 1265px 实际内容宽下课程卡和本周训练卡同顶、同底、同高；1085px 下概览正常单列；375px 实际内容宽下两项指标改为单列；各尺寸页面与课程卡均无横向溢出，浏览器控制台无 warning / error
server verification: scripts/check.py 全部通过；scripts/test_sync_ballet.py 18 项通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=209 200、受保护 app.js?v=170 未认证 302、芭蕾插画 200、Blog 200；nginx 与 maxnow-auth 均 active
safety: 仅部署静态页面、脱敏课程卡展示和本地装饰素材；未读取 PHPSESSID、未访问闻道，也未提交预约、排队、取消或转课
```

2026-07-30 已修复芭蕾票券人物被裁切和遮淡：

```text
deployed commit: f1041fa Align membership artwork and responsive checks
version: 1.0.7.55
changes: 插画层移到票券底色之上并改用 contain 完整缩放；宽卡左图右信息且两项指标并排，中等卡宽在舞者右侧纵排指标，手机端将完整人物缩入标题左侧
asset cache: styles.css?v=210；app.js?v=170
art asset: dash/assets/ballet/membership-ballerina.webp（720×1080 WebP，26,934 bytes；从手尖到足尖完整显示）
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-215915-membership-artwork
runtime data stash: 0d6b9a5ed088d79e20f04df4a838d45023d738ab（部署后保留，除 project-meta.* 外的服务器运行时数据已按原路径恢复）
local visual verification: 2560×1440 宽卡按参考方向呈现左侧完整舞者与右侧双指标；2048×1200、1600×1000、1280×900 中等卡宽显示完整舞者并在右侧纵排指标；390×844 将完整舞者缩入标题左侧；桌面概览卡同顶、同底、等高，全部尺寸无横向溢出且浏览器控制台无 warning / error
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=210 200、芭蕾插画 200、Blog 200；nginx、maxnow-auth 与三个芭蕾 timer 均 active，rolling / full / 自动抢课 service 均 inactive
safety: 仅部署静态样式、响应式契约和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已取消课程卡外层面板并扩展票券内容：

```text
deployed commit: a78bff3 Simplify ballet membership ticket
version: 1.0.7.56
changes: 删除课程卡外围普通白色 panel；Course Card / 课程卡 / 有效卡数量并入暖象牙票券顶部；删除左右半圆缺口；事实区向左扩展；手机端重置事实区偏移，修复 20px 横向溢出
asset cache: styles.css?v=211；app.js?v=171
runtime data backup: /var/backups/maxnow-dashboard-predeploy-a78bff3-20260730-2215.tgz（部署前完整备份 dash/data）
local visual verification: 2048×1200、1600×1000、1280×900、390×844 下均无整页横向溢出；2048px / 1600px 三个概览格同顶、同底、同高；课程卡内部无内容溢出、半圆缺口节点为 0、浏览器控制台无 warning / error
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=211 200、受保护 app.js?v=171 未认证 302、芭蕾插画 200、Blog 200；nginx 与 rolling / full / Session 状态 / 自动抢课 timer 均 active
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已修正课程票券色差、插画、圆环和内框：

```text
deployed commit: 53ee68f Polish ballet membership ticket
version: 1.0.7.57
changes: 票券底色改为与插画纸色一致的 #fefaf4 并取消图片混合模式；宽卡遮罩延后到横向脚尖之后；有效卡标签改为玫瑰金；圆环两行数字改为 flex 纵向居中；删除顶部内分隔线和右侧票根虚线
asset cache: styles.css?v=212；app.js?v=172
runtime data backup: /var/backups/maxnow-dashboard-predeploy-53ee68f-20260730-2300.tgz（部署前完整备份 dash/data）
local visual verification: 3840×1400、2048×1200、1600×1000、390×844 均无整页或课程卡内容溢出；2048px / 1600px 三个概览格同顶同底等高；圆环当前天数与总天数保持 1px 间隔；内框线节点为 0；控制台无 warning / error
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=212 200、受保护 app.js?v=172 未认证 302、芭蕾插画 200、Blog 200；nginx、maxnow-auth 与四个芭蕾 timer 均 active
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已分离课程票券舞者与事实区并缩小圆环数字：

```text
deployed commit: a7ac5bd Separate membership artwork and facts
version: 1.0.7.58
changes: 330px 以上课程票券取消舞者右侧遮罩，改为互不重叠的左右物理分区；中等卡使用 44% 舞者宽度与 45% 事实区起点，宽卡使用 40% 舞者宽度与 42% 事实区起点，标题、日期和指标从横向脚尖之后开始；有效天数圆环当前天数从 24px 缩至 18px，总天数为 9px
asset cache: styles.css?v=213；app.js?v=172
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-membership-foot-ring-a7ac5bd/dash-data.tgz（部署前完整备份 dash/data）
local visual verification: 3840×1400 宽卡的舞者区域与事实区保持 25.89px 正向间距；2048×1200 与 1600×1000 三个概览格同顶、同底、等高，事实区与舞者区分别保持 7.35px / 5.95px 间距；390×844 无整页横向溢出；圆环数字为 18px / 9px 并保持 1px 纵向间距
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=213 200、受保护 app.js?v=172 未认证 302、芭蕾插画 200、Blog 200；nginx、maxnow-auth 与四个芭蕾 timer 均 active，rolling / full / 自动抢课 service 均 inactive
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已拆开课程票券有效进度文字与圆环：

```text
deployed commit: e860e36 Separate membership progress ring layout
version: 1.0.7.59
changes: 有效进度卡改为三行网格，首行仅放标签和右上 50px 小圆环，主比例与到期说明分别独占后两行；圆环内当前天数从 18px 缩至 15px，总天数从 9px 缩至 8px
asset cache: styles.css?v=214；app.js?v=172
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-membership-ring-layout-e860e36/dash-data.tgz（部署前完整备份 dash/data）
local visual verification: 3840×1400、2048×1200、1600×1000、390×844 下主比例位于圆环下方并保持至少 8px 间距；到期说明均保持单行；卡内和整页横向溢出为 0；2048px / 1600px 三个概览格同顶、同底、同高
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；首页 302、登录页 200、未认证 ballet 数据 401、styles.css?v=214 200、Blog 200；nginx、maxnow-auth 与四个芭蕾 timer 均 active，rolling / full / 自动抢课 service 均 inactive
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已放大课程票券有效期圆环并收小正文：

```text
deployed commit: 7623f43 Rebalance membership progress scale
version: 1.0.7.60
changes: 有效期圆环从 50px 放大至 66px，环内数字继续保持 15px / 8px；正文主数字从最高 38px 收至最高 30px，前后文字为 12px，到期说明为 10px
asset cache: styles.css?v=215；app.js?v=172
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-membership-ring-scale-7623f43/dash-data.tgz（部署前完整备份 dash/data）
local visual verification: 3840×1400、2048×1200、1600×1000、390×844 下圆环与标签保持 8–10px 间距，正文位于圆环下方；卡内和整页横向溢出为 0；2048px / 1600px 三个概览格同顶、同底、同高
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；styles.css?v=215 200、首页 302、登录页 200、未认证 ballet 数据 401、Blog 200；nginx、maxnow-auth 与四个芭蕾 timer 均 active，rolling / full / 自动抢课 service 均 inactive
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-30 已将课程票券圆环比例改为单行：

```text
deployed commit: d913c74 Align membership ring ratio inline
version: 1.0.7.61
changes: 圆环内当前天数与总天数从上下两行改为单行横排 N /总天数；两段间距 2px，总天数下移 1px 做光学对齐
asset cache: styles.css?v=216；app.js?v=172
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260730-membership-ring-inline-d913c74/dash-data.tgz（部署前完整备份 dash/data）
local visual verification: 2048×1200、1600×1000、390×844 下当前天数与总天数保持同一行，两段中心高度差不超过 1px，组合中心与圆心误差小于 0.01px；卡内和整页横向溢出为 0
server verification: 61 项芭蕾测试和 scripts/check.py 全部通过；nginx -t 通过；styles.css?v=216 200、首页 302、登录页 200、未认证 ballet 数据 401、Blog 200
safety: 仅部署静态页面、脱敏课程卡展示和文档；未读取 PHPSESSID、未访问闻道，也未触发同步、预约、候补、取消或转课
```

2026-07-31 已部署周日自动抢课五节目标：

```text
deployed commit: 417c83c Update Sunday ballet booking targets
version: 1.0.7.62
changes: 自动抢课目标替换为周五李俊软开、周五王嘉豪 L1、周二王嘉豪软开、周二王嘉豪 L1、周四李俊软开，均为大教室晚间课；当前实际顺序为周五两节、周二两节、周四一节
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260731-ballet-booking-targets-417c83c（完整 dash/data、变更前配置、私有状态与公开状态）
runtime data stash: predeploy-ballet-booking-targets-20260731（部署后保留；除 project-meta.* 与自动抢课 fallback 外的服务器运行数据已恢复）
live verification: 2026-07-31 21:48 北京时间通过 wenda-live 只读核对截图周二 / 周四 / 周五五节的时间、老师和教室；8 月 4–7 日下周目标课当时尚未发布
server verification: scripts/check.py 全部通过；nginx -t 通过；安全 preview 发布 8 月 2 日 14:20 计划且 totalRuns / totalBooked 仍为 0；timer enabled / active / waiting，service inactive，LastTriggerUSec 为空；首页 / 登录页 / 未认证自动抢课状态 / Blog 为 302 / 200 / 401 / 200
safety: 仅执行闻道课表 GET 与本地无网络 preview；未手动启动自动抢课 service，未提交预约、候补、取消或转课
```

2026-07-31 已部署精确目标自动候补：

```text
deployed commit: ab6d02d feat: auto-waitlist configured ballet targets
version: 1.0.8.00
changes: 五个固定目标命中 available 时预约、命中 queue_available 时候补；已预约 / 已排队不重复提交，统一实时核验区分 booked / waitlist 并保留安全候补位次；Cloud 分开展示累计预约与候补
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260731-auto-waitlist-ab6d02d（完整 dash/data、变更前配置、自动抢课私有状态与公开状态）
runtime data stash: predeploy-auto-waitlist-20260731（部署后保留；服务器运行数据已恢复，project-meta.* 已按新版本重新生成）
local verification: 11 项 fast-path fixture 测试与 scripts/check.py 全部通过；1600×900 和 390×844 下 Cloud 卡、三项指标与“0 约 · 0 候”无卡内或整页横向溢出
server verification: 11 项 fast-path fixture 测试、scripts/check.py 与 nginx -t 全部通过；无网络 preview 发布 waitlistEnabled=true、五个目标与 8 月 2 日 14:20 计划，totalRuns / totalBooked / totalWaitlisted 均为 0；私有状态 0600、公开状态 root:www-data 0640；timer enabled / active / waiting，service inactive，LastTriggerUSec 为空；首页 / 登录页 / 未认证自动抢课状态 / Blog 为 302 / 200 / 401 / 200
safety: 未手动运行 execute、未启动自动抢课 service、未读取凭据、未访问闻道；部署与验收没有提交预约、候补、取消或转课，真实 mutation 仍只允许由周日 timer 处理精确配置目标
```

2026-08-02 已部署课程优先与并发预检 Fast Path：

```text
deployed commit: 3f97fa7 Speed up ballet booking fast path
version: 1.0.8.08
changes: 一级优先级改为芭蕾 L1 > 软开，二级按同课程日期周六 > 周日 > 周五 > 其他日期；课表最多 3 路并发且同日共享，卡 / 规则最多 2 路并发预检并设 8 秒有效期，HTTPS 最多 3 条 keep-alive，最终详情最多 3 路并发只读核验；真实 mutation 严格串行
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-145710-booking-fast-pipeline（完整 dash/data、自动抢课私有状态与公开状态）
runtime data stash: predeploy-booking-fast-pipeline-20260802-145710（部署后保留；服务器权威运行数据已恢复，project-meta.* / project-status.* 与自动抢课公开状态按新版本重新生成）
local verification: 22 项预约测试与 scripts/check.py 全部通过；1600px 下自动抢课 / Session 双卡同顶同底等高，390px 下正常单列，长优先级文案和整页均无横向溢出
server verification: 22 项预约测试、scripts/check.py、systemd-analyze verify 与 nginx -t 全部通过；无网络 preview 保留 totalRuns=1 / totalBooked=4 / totalWaitlisted=1 / lastStatus=success，发布下一次 2026-08-09 14:20 计划和新顺序；私有状态 root:www-data 0600、公开状态 root:www-data 0640；timer enabled / active，下次 14:19:35，service inactive；未认证状态接口 401
safety: 部署与验收只运行无网络 preview；未手动运行 execute、未启动自动抢课 service、未读取凭据、未访问闻道，也没有提交预约、候补、取消或转课
```

2026-08-02 已部署芭蕾课程预约 / 抢课双工作区：

```text
deployed commit: 6acd378 feat: split ballet booking workspace into tabs
version: 1.0.8.09
changes: 课程计划左侧改为课程预约；右侧抢课新增累计已抢到、当前已预约、上次平均耗时两张摘要卡，以及代抢 / 上次抢课结果两个互斥 Tab；上次结果直接读取执行记录自身课程日期
asset cache: styles.css?v=219；app.js?v=180
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-151842-ballet-booking-tabs/dash-data.tgz
runtime data stash: e4c69791b53d727bd3e62152a91267e0f7204602（部署后保留；服务器权威运行数据已恢复，project-meta.* / project-status.* 按新版本重新生成）
local visual verification: 1600×1000 下课程预约 / 抢课两栏同顶同底，双摘要卡同高；390×844 下课程区与摘要卡单列、两个内容 Tab 仍并排，课程行与整页无横向溢出；Tab 切换、空结果与控制台均正常
server verification: scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 自动抢课状态 / styles.css?v=219 / Blog 为 302 / 200 / 401 / 200 / 200；nginx 与 maxnow-auth active，自动抢课 timer enabled / active、下次 2026-08-09 14:19:35，service inactive
safety: 仅部署静态页面、脱敏状态展示和文档；未运行 preview / execute、未启动自动抢课 service、未读取凭据、未访问闻道，也未提交预约、候补、取消或转课
```

2026-08-02 已部署紧凑版本月训练热力图：

```text
deployed commit: 28d21cf fix: compact ballet training heatmap
version: 1.0.8.10
changes: 热力图外框在桌面收敛为最大 840px 并左对齐，格子高度、间距和内边距同步压缩；未纳入同步的日期改为低对比浅底虚线格并隐藏重复破折号，手机端仍占满可用宽度
asset cache: styles.css?v=220；app.js?v=180
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-152810-ballet-heatmap-compact
runtime data stash: ea2ea3ebf81d57c879a20c1e42915a4f19fef022（部署后保留；服务器权威运行数据已恢复，project-meta.* / project-status.* 按新版本重新生成）
local visual verification: 1600×1000 下热力图外框宽 840px、内部无多余横向空白，训练趋势卡仍为 1234px；390×844 下图表宽 301px、七列网格宽 280px，图表、格子和整页均无横向溢出；控制台无错误或警告
server verification: scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / styles.css?v=220 / Blog 为 302 / 200 / 200 / 200；自动抢课 timer enabled / active、下次 2026-08-09 14:19:35，service inactive
safety: 仅部署静态样式和文档；未运行 preview / execute、未启动自动抢课 service、未读取凭据、未访问闻道，也未提交预约、候补、取消、转课或课程同步
```

2026-08-02 已部署三等分抢课摘要与总耗时口径：

```text
deployed commit: 836b339 feat: clarify ballet booking metrics
version: 1.0.8.11
changes: 抢课摘要改为累计抢到 / 当前已预约 / 上次抢课耗时三张等宽卡；上次耗时优先显示 criticalPathMilliseconds 总耗时，66,107 ms 展示为 66.1 s，并补充 5 个目标、平均 13.2 s/节；结果行课程名使用稳定日期列比例统一左边缘
asset cache: styles.css?v=221；app.js?v=181
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-155324-ballet-booking-metrics-tabs/dash-data.tgz
runtime data stash: cefee324d51da19945517481461fa34fe751eafd（部署后保留；服务器权威运行数据已恢复，project-meta.* / project-status.* 按新版本重新生成）
local visual verification: 1600×1000 下三张摘要卡同顶、同底、等宽、等高，五条结果课程名横坐标一致，状态徽标右边缘一致；390×844 下仍为三等分且卡片、摘要区和整页横向溢出均为 0
server verification: scripts/check.py 与 nginx -t 全部通过；权威公开状态保留 totalBooked=4 / totalWaitlisted=1 / criticalPathMilliseconds=66107 / 5 records；未登录 Dash / 登录页 / 自动抢课状态 / styles.css?v=221 / app.js?v=181 / Blog 为 302 / 200 / 401 / 200 / 302 / 200；nginx 与 maxnow-auth active，自动抢课 timer active、下次 2026-08-09 14:19:35，service inactive
safety: 仅部署静态页面、脱敏状态展示和文档；未运行 preview / execute、未启动自动抢课 service、未读取凭据、未访问闻道，也未提交预约、候补、取消、转课或课程同步
```

2026-08-02 已部署课表紧凑卡老师姓名保留修复：

```text
deployed commit: 107b0b8 fix: keep timetable teachers visible
version: 1.0.8.12
changes: 课程卡顺序调整为课程名 / 老师 / 人数与排队 / 时间与状态；移除 1101px–1500px 和重叠窄卡隐藏老师的规则；60 分钟卡的人数与底部事实分别固定单行，空间不足只压缩次级人数文字
asset cache: styles.css?v=222；app.js?v=182
deployment path: 主分支推送后服务器已自动更新到相同提交；服务器原有 dash/data 运行时改动保持存在，本次未手动 stash、覆盖或刷新课表数据
local visual verification: 2048px 下 60 分钟已预约软开卡同时显示王嘉豪、15/12 人、排队 4、19:00–20:00 和已预约且卡内无溢出；1280px 老师行继续显示；390px 下 23 张紧凑卡老师全部可见，整页横向溢出为 0
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=222 / app.js?v=182 / Blog 为 302 / 200 / 401 / 200 / 302 / 200；课程同步和自动抢课 service inactive，自动抢课 timer active
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署训练趋势与上课历史同高并排布局：

```text
deployed commit: d8ed019 feat: compact ballet history beside training chart
version: 1.0.8.17
changes: 桌面训练详情改为左侧图表决定行高、右侧紧凑历史绝对铺满同高区域；主页面最近 5 节、手机最近 3 节，完整当前范围历史进入右侧独立滚动抽屉；本月 / 今年 / 全部同步筛选历史和总数
asset cache: styles.css?v=226；app.js?v=187
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-171930-training-history-drawer/dash-data.tgz
runtime data stash: 3643f3bd5b848cf7890be7a884512d3cb3aa5d21（部署后保留；服务器权威运行数据已恢复，project-meta.* 按新版本重新生成）
local visual verification: 1440px 下图表 / 历史同顶同底且均高 386px，向预览临时追加到 44 条后整行仍为 386px；1000px 下上下排列；390px 下只显示最近 3 条、抽屉占满可用宽度，整页无横向溢出；抽屉 Esc 关闭后焦点返回入口
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上并排详情、历史抽屉与最多 5 条预览标记存在；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=226 / Blog 为 302 / 200 / 401 / 200 / 200；nginx 与 maxnow-auth active，课程同步与自动抢课 service inactive，自动抢课 timer active、下次 2026-08-09 14:19:35
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署今年 / 全部训练折线图紧凑宽度：

```text
deployed commit: 9174284 fix: compact ballet trend charts
version: 1.0.8.13
changes: 今年折线按 8 个已显示月份收敛为 776px；全部只有 1 个年份时收敛为 420px；两者均左对齐、最大 840px，手机端占满可用宽度
asset cache: styles.css?v=223；app.js?v=183
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-162356-ballet-trend-compact/dash-data.tgz
local visual verification: 2048px 下本月 / 今年 / 全部图表宽度分别为 840px / 776px / 420px，均左对齐且整页横向溢出为 0；390px 下三种图表均为可用宽度 301px，图表与整页横向溢出均为 0
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=223 / Blog 为 302 / 200 / 401 / 200 / 200；课程同步与自动抢课 service 均 inactive，自动抢课 timer active、下次 2026-08-09 14:19:35
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署抢课摘要累计候补口径修复：

```text
deployed commit: 11ad94b fix: show cumulative ballet waitlist total
version: 1.0.8.14
changes: 抢课中间摘要卡从当前未来预约 / 候补列表数量改为自动抢课累计 totalWaitlisted；线上显示累计抢到 4 节、累计候补 1 节
asset cache: styles.css?v=223；app.js?v=184
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-163704-ballet-waitlist-summary/dash-data.tgz
local visual verification: 2048px 与 390px 下“累计抢到 / 累计候补 / 上次抢课耗时”三张摘要卡同顶同底等宽，摘要区与整页横向溢出均为 0
server verification: 17 项自动抢课测试、20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；权威脱敏状态 totalBooked=4 / totalWaitlisted=1；未登录 Dash / 登录页 / 自动抢课状态 / Blog 为 302 / 200 / 401 / 200；课程同步与自动抢课 service inactive，自动抢课 timer active、下次 2026-08-09 14:19:35
safety: 仅部署静态页面、脱敏状态展示和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署代抢与上次结果并列展示：

```text
deployed commit: 9dfe541 feat: show ballet booking results side by side
version: 1.0.8.15
changes: 移除“代抢 / 上次抢课结果”点击切换与隐藏面板，改为两个始终同时渲染的独立列表；容器可容纳时左右等分并列，空间不足时自然上下排列，两列各自保留标题与数量且不设置内部滚动
asset cache: styles.css?v=224；app.js?v=185
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-165136-ballet-booking-parallel/dash-data.tgz
local visual verification: 1280px 视口下抢课卡可用宽度约 425px，两组列表自动上下排列并同时可见，Tab 按钮数量和组件 / 整页横向溢出均为 0；自适应网格在容器可容纳两个 360px 最小列时切换为左右等分
server verification: 17 项自动抢课测试、20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上新双列表结构存在、旧 Tab 状态与事件逻辑不存在，权威脱敏状态保留 totalBooked=4 / totalWaitlisted=1 / 5 records / criticalPathMilliseconds=66107；未登录 Dash / 登录页 / 自动抢课状态 / styles.css?v=224 / app.js?v=185 / Blog 为 302 / 200 / 401 / 200 / 302 / 200；nginx 与 maxnow-auth active，课程同步与自动抢课 service inactive，自动抢课 timer active、下次 2026-08-09 14:19:35
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署课表紧凑卡完整时间修复：

```text
deployed commit: 406f766 fix: keep timetable times visible
version: 1.0.8.16
changes: 60 分钟课程起止时间改为不可收缩事实并禁止省略号；宽桌面完整时间与状态同排，1101px–1500px 窄卡把状态放到完整时间下一行，老师姓名继续保留，人数 / 排队仍为优先压缩项
asset cache: styles.css?v=225；app.js?v=186
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-170334-timetable-time-visible/dash-data.tgz
local visual verification: 1280px 下 23 张 60 分钟紧凑卡全部得到完整 HH:MM–HH:MM 时间；最窄卡约 57px，时间与状态均在卡片边界内，老师缺失 0 条，卡片与整页横向溢出均为 0；已预约软开明确显示 19:00–20:00
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上时间标记与 text-overflow: clip 规则存在，macOS 用量 17:00 自动更新同时保留；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=225 / app.js?v=186 / Blog 为 302 / 200 / 401 / 200 / 302 / 200；nginx 与 maxnow-auth active，课程同步与自动抢课 service inactive，自动抢课 timer active、下次 2026-08-09 14:19:35
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署抢课双 Tab 面板边界：

```text
deployed commit: 3f60fe5 style: frame ballet booking tabs
version: 1.0.8.18
changes: “代抢”和“上次抢课结果”改为两个始终同时展示、各自带完整外框的 Tab 面板；“代抢”固定作为左侧标题，宽时等分同高并排，窄时自然上下排列
asset cache: styles.css?v=227；app.js?v=187
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-173434-booking-tab-panels/dash-data.tgz
runtime data stash: 4621479660ff13b53e4c2bea9a996c6dd8ff5aa0（部署后保留；服务器权威运行数据已恢复，project-meta.* 按新版本重新生成）
local visual verification: 2048px 下双面板同顶同底、各占一半且高度均为 567px；1000px 与 390px 下上下排列并同时可见，页面横向溢出为 0，控制台无错误或警告
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上双面板与 styles.css?v=227 标记存在；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=227 为 302 / 200 / 401 / 200；课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active，自动抢课下次 2026-08-09 14:19:35
safety: 仅部署静态页面、样式和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署训练历史两列条件预览：

```text
deployed commit: 33c7912 fix: compact ballet history preview
version: 1.0.8.19
changes: 1501px 以上图表轨道按热力图 / 折线实际宽度收敛，历史紧接右侧；删除重复“节 / h”单位徽标；历史桌面两列最多 8 条、手机单列最多 3 条，只有超量时显示“查看更多”
asset cache: styles.css?v=229；app.js?v=188
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-175003-history-grid/dash-data.tgz；并额外保留 post-fast-forward-data.tgz
runtime data stashes: 0b31102e8361af6002ea58f831e79a93b0f376b9（部署前完整数据）；1a9de77bd65730ff82ce97f0e2eeec7e124c0bc7（部署中途定时刷新数据）
runtime recovery: 首次恢复数据时撞上 Dashboard / 行情 / Ricky 定时刷新并安全停止；随后应用部署前完整 stash，再从中途 stash 精确恢复较新的 dashboard.*、market-indices.*、ricky.*，project-meta.* 按新版本重新生成
local visual verification: 2048px 下热力图宽 840px、历史紧邻且占满剩余 799px，中间仅保留 16px 正常间距；4 条历史为两行两列且不显示入口；390px 下 4 条记录只预览 3 条并显示“查看更多”；1500px 上下排列，全部场景横向溢出为 0且控制台无错误
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=229 / app.js?v=188 为 302 / 200 / 401 / 200 / 302；课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署课表当前时间标签防遮挡修复：

```text
deployed source commit: 28e1d1f fix: keep timetable now label clear
version: 1.0.8.20
changes: 当前时间数字改为最左侧时间轴第 1 列的独立网格项；玫瑰色横线只跨第 2 列至末列，课程卡与时间标签在结构上不再共用网格列
asset cache: styles.css?v=230；app.js?v=189
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-180546-timetable-now-label/dash-data.tgz
runtime data stash: stash@{0}，说明为 predeploy-timetable-now-label-20260802-180546；部署后保留，除 project-meta.* 外的服务器权威运行数据均从该 stash 按原脏文件清单精确恢复，project-meta.* 按新版本重新生成
deployment path: 通过本地 Git bundle 快进服务器 main 到 `5c1ec94`；未覆盖或刷新课程数据
local visual verification: 2048px 与 1280px 下标签 / 横线分别从第 1 / 第 2 网格列开始，间距均为 7px；时间标签与全部课程卡交集数量为 0，课表与整页横向溢出均为 0
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；未登录首页 / 芭蕾数据为 302 / 401；nginx 与 maxnow-auth active，课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署代抢普通标题样式：

```text
deployed commit: f088f2d fix: render booking columns as titled sections
version: 1.0.8.21
changes: 移除“代抢 / 上次抢课结果”居中粉色胶囊式伪 Tab；两栏顶部改为英文眉题、左对齐中文标题和右侧节数状态，继续同时展示完整列表
asset cache: styles.css?v=231；app.js?v=190
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-181419-booking-headings/dash-data.tgz
runtime data stash: stash@{0}，说明为 predeploy-booking-headings-20260802-181419；部署后保留，除 project-meta.* 外的服务器权威运行数据按部署前脏文件清单精确恢复，project-meta.* 按新版本重新生成
local visual verification: 2048px 下两栏标题与“抢课”均为 16px，标题左边缘与英文眉题对齐，表头边框为 0、背景透明、旧 Tab class 数量为 0；双栏同顶同底等宽，1000px 与 390px 下自然堆叠且无横向溢出
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上新标题结构存在且旧 Tab class 不存在；未登录首页 / 登录页 / 芭蕾数据 / styles.css?v=231 为 302 / 200 / 401 / 200；课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、样式、脱敏展示逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署训练趋势卡与历史卡统一样式：

```text
deployed source commit: 33ee9e5 fix: align ballet trend and history cards
version: 1.0.8.22
changes: “8 月上课节数热力图”标题与 Training trend 眉题移入左侧完整卡片；左右卡片共用边框、圆角、背景和 hover 体系；内层热力图 / 折线图移除第二层边框、阴影与位移
asset cache: styles.css?v=232；app.js?v=190
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-182502-training-card-heading/dash-data.tgz
runtime data stash: 9c832c39a6a5a89a46819361921730636e13bb32（部署后保留；除 project-meta.* 外的服务器权威运行数据按部署前脏文件清单恢复，project-meta.* 按新版本重新生成）
local visual verification: 2048px 下趋势卡与历史卡 top / bottom / height 差值均为 0，内层图表 border 0 / radius 0 / shadow none；1500px 与 390px 下正常上下排列且整页无横向溢出
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；未登录首页 / 登录页 / 芭蕾数据为 302 / 200 / 401；课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、样式和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署芭蕾周记录小红书封面：

```text
deployed source commit: 88d4d59 feat: add ballet weekly cover generator
version: 1.0.8.25
changes: 芭蕾页顶部新增 week N 入口；浏览器用固定 1280×1710 粉色手作底图和透明手绘 0–9 本地拼合本周封面，支持预览、复制图片和下载 PNG；2026-07-27 至 2026-08-02 为 week 2，北京时间每周一加一
asset cache: styles.css?v=233；app.js?v=191；底图 template-v1.png；配置 template.json
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-203403-ballet-week-cover/dash-data.tgz
runtime data stash: 2509f20ea985c3ff51b515260d94a881b6138856（部署后保留；服务器原有运行数据按部署前脏文件清单恢复，project-meta.* / project-status.* / token-usage.* 按新版本重新生成）
deployment path: 本地 origin/main 推送到 88d4d59 后，通过校验过的 Git bundle 将服务器 main 从 65e368d 快进；未覆盖或刷新课程数据
local verification: 1280×720 与 390×844 无横向溢出，画布内部尺寸 1280×1710，剪贴板复制和 PNG 下载均成功；合并最新 Codex 用量数据后 scripts/check.py、Node 语法检查与 git diff --check 通过
server verification: scripts/check.py 与 nginx -t 全部通过；线上底图识别为 1280×1710 PNG，未登录首页 / 登录页 / 芭蕾数据 / 模板配置 / Blog 为 302 / 200 / 401 / 200 / 200；nginx 与 maxnow-auth active，课程同步、完整同步和自动抢课 service 均 inactive，自动抢课 timer active
 safety: 仅部署静态页面、图片素材、浏览器本地拼图逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署芭蕾周记录入口对齐与预生成加速：

```text
deployed source commit: 2ede444 fix: align and warm ballet cover trigger
version: 1.0.8.26
changes: week N 入口移到“已同步”右侧并复用 12px / 700 / 30px 状态胶囊规格；进入芭蕾页后利用浏览器空闲时间预生成，同页多个触发动作共享生成任务，模板配置不再每次点击强制重取
asset cache: styles.css?v=234；app.js?v=192
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-205849-ballet-cover-status/dash-data.tgz
runtime data stash: 3d91647953986c5e61f670081fd395db38a2da34（部署后保留；服务器权威 dash/data 已从备份恢复，project-meta.* / project-status.* 按新版本重新生成）
deployment path: 通过校验过的 Git bundle 将服务器 main 从 4b0c3e7 快进到 2ede444；未覆盖或刷新课程数据
local visual verification: 1280×720 与 390×844 下 week 2 均位于“已同步”右侧、同排等高且整页横向溢出为 0；进入芭蕾页 1.6 秒后封面已预生成，点击后约 0.35 秒完成缓存弹窗状态；桌面 / 手机弹窗无溢出且控制台无错误
server verification: scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=234 / Blog 为 302 / 200 / 401 / 200 / 200；课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、样式、浏览器本地拼图逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-02 已部署训练概览刷新截止口径：

```text
deployed source commit: 3ec80c0 feat: refresh ballet training summary
version: 1.0.8.27
changes: 芭蕾顶部训练概览改为本周训练次数 / 时长 / 最喜欢的课和总训练次数 / 时长 / 全部时间最喜欢的课；所有统计只纳入状态明确、存在结束时间且结束时间不晚于 dataAsOf 刷新时间的已完成课程
asset cache: styles.css?v=235；app.js?v=193
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260802-232052-ballet-training-summary/dash-data.tgz
runtime data stash: 9ef0e168870d7b0dec97e3f90a5390a61bd79b57（部署后保留；服务器原有 dash/data 已从备份恢复，project-meta.* / project-status.* / token-usage.* 按新版本重新生成）
deployment path: 本地 origin/main 推送到 3ec80c0 后，通过校验过的 Git bundle 将服务器 main 从 4ed5792 快进；未覆盖或刷新课程数据
local visual verification: 刷新时间 2026-07-30 19:06 的样例中，19:45 才结束的课程被排除；1600px 三张顶部卡同顶同底等高，1280px 正常换行，390px 六项统计单列且无横向溢出
server verification: scripts/check.py 与 nginx -t 全部通过；未登录 Dash / 登录页 / 芭蕾数据 / styles.css?v=235 / app.js?v=193 / Blog 为 302 / 200 / 401 / 200 / 302 / 200；nginx 与 maxnow-auth active，课程同步、完整同步和自动抢课 service 均 inactive，三个 timer 均 active
safety: 仅部署静态页面、样式、浏览器端脱敏统计逻辑和文档；未访问闻道、未运行课程同步、未启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-03 已部署芭蕾训练周简报：

```text
deployed source commit: 59e1e37 feat: add ballet weekly brief
version: 1.0.9.00
changes: week N 弹窗增加可点击或左右滑动切换的训练周简报；固定 1280×1710 底图保留标题、指标名和装饰，浏览器用项目内置 Ma Shan Zheng 字体填写周数、日期与训练概览六项动态值；统计截止到最近一个已到达的周日 20:00
asset cache: styles.css?v=236；app.js?v=194；底图 brief-template-v1.png；字体 MaShanZheng-Regular.ttf + OFL.txt
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260803-2148-ballet-weekly-brief/dash-data.tgz；旧 timer 同目录保留为 maxnow-ballet-sync.timer.before
runtime data stash: 7982c67a3acc9e187c929ecb28cfa6167ab16007（部署后保留；服务器原有 dash/data 已从备份恢复，project-meta.* / project-status.* / token-usage.* 按新版本重新生成）
deployment path: 本地 origin/main 推送到 59e1e37 后，通过校验过的 Git bundle 将服务器 main 从 ff2a47d 快进；未覆盖或刷新课程数据
timer safety: 更新 unit 前先停止 maxnow-ballet-sync.timer，并在重启前刷新 persistent stamp；没有补跑已错过的周日 20:00，同步 service 自部署起无 journal 条目，下一次周简报触发为 2026-08-09 20:00
local visual verification: 1280×900 与 390×844 下双页画布等宽等高、弹窗和页面无横向溢出；按钮切换、左右滑动、复制、下载及 MaxNow Week Hand 字体加载正常
server verification: 20 项芭蕾测试、scripts/check.py 与 nginx -t 全部通过；线上底图为 1280×1710，字体与 OFL 文件存在；未登录 Dash / 登录页 / 芭蕾数据 / 周简报底图 / 字体 / 模板配置为 302 / 200 / 401 / 200 / 200 / 200；三个 timer 均 active，课程同步、完整同步和自动抢课 service 均 inactive
safety: 仅部署静态页面、图片 / 字体素材、浏览器端脱敏统计和 rolling timer 的周日 20:00 只读触发；未访问闻道、未运行同步、未启动自动抢课，也未提交预约、候补、取消或转课
```

2026-08-03 已部署芭蕾周记录首次加载修复：

```text
deployed source head: 890861a（功能提交 484673a fix: unblock ballet weekly images）
version: 1.0.9.01
changes: 两张运行时底图改为 120642 / 181852 bytes WebP，周简报动态字改为 30568 bytes 同款 Ma Shan Zheng WOFF2 子集；进入页面只空闲预生成封面，切换到周简报后才加载第二张图，图片加载增加 20 秒超时
asset cache: styles.css?v=237；app.js?v=195；template-v1.webp；brief-template-v1.webp；MaShanZheng-Weekly.woff2
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260803-221750-ballet-week-image-load/dash-data.tgz
runtime data stash: a4b6d2cff0090bea15fa04431223f6b561027778（部署后保留；服务器权威 dash/data 已从备份恢复，project-meta.* / project-status.* / token-usage.* 按新版本重新生成）
deployment path: origin/main 先合并同期 Windows / macOS Codex 用量提交，再通过校验过的 Git bundle 将服务器 main 从 be75a88 快进到 890861a；未覆盖或刷新芭蕾课程数据
local visual verification: 1280px 下 week 3 封面与 week 2 周简报均生成成功，周简报约 1.8 秒完成，内置字体已加载，画布保持 1280×1710，整页横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；三项新资源线上回环均为 200，下载耗时 0.09 / 0.09 / 0.10 秒；未登录 Dash / 登录页 / Blog 为 302 / 200 / 200；nginx、认证和三个相关 timer 均 active，课程同步、完整同步和自动抢课 service 均 inactive
safety: 仅部署静态代码、WebP / WOFF2 素材和文档；未修改 timer / unit，未访问闻道、未运行课程同步、未启动自动抢课，也未提交预约、候补、取消或转课
```

2026-08-03 已部署芭蕾周简报字体匹配修复：

```text
deployed source commit: 6c38dc6 fix: match ballet weekly brief font
version: 1.0.9.02
changes: 周简报动态周数、日期、次数、时长和课程名改用 Zhi Mang Xing；其松长毛笔字形更接近固定底图“芭蕾周记录”，并固定为后续每周统一字体
asset cache: styles.css?v=238；ZhiMangXing-Weekly.woff2 为 46108 bytes，完整 TTF、子集字符清单和 OFL 许可保留
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260803-225118-ballet-week-font-match/dash-data.tgz
runtime data stash: e7e9a5d15c94fa35e90fb1cd50843d27a8bf76f5（部署后保留；服务器权威 dash/data 已恢复，project-meta.* 按新版本重新生成）
deployment path: origin/main 快进到 6c38dc6，再通过校验过的 Git bundle 将服务器 main 从 c38983c 快进；未覆盖或刷新芭蕾课程数据
local visual verification: 1280px 真实弹窗生成成功，画布保持 1280×1710；新动态值与固定标题的毛笔感明显接近，375px 可用宽度下弹窗左右边界均在视口内且整页无横向溢出
server verification: scripts/check.py 与 nginx -t 全部通过；新字体识别为 46108 bytes WOFF2，styles.css?v=238 与字体引用存在；未登录入口 / 登录页为 302 / 200，nginx、认证与三个相关 timer 均 active，课程同步、完整同步和自动抢课 service 均 inactive
safety: 仅部署静态样式、字体素材和文档；未访问闻道、未运行课程同步、未启动自动抢课，发布时三项 service 无新增日志，也未提交预约、候补、取消或转课
```

2026-08-03 已部署芭蕾周简报页眉对齐修复：

```text
deployed source commit: f092a1b fix: align ballet weekly brief header
version: 1.0.9.03
changes: 动态周数基线从 378 下移到 390，与底图“第 / 周”对齐；页眉日期从英文月份改为 MM.DD–MM.DD 纯数字格式，例如 07.27–08.02
asset cache: app.js?v=196；template.json 的 briefWeekNumberBaselineY=390
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260803-230302-ballet-week-header/dash-data.tgz
runtime data stash: bbd24ae0fa6f7145b0928c29ea2f59368fdc97a1（部署后保留；服务器权威 dash/data 已恢复，project-meta.* 按新版本重新生成）
deployment path: 合并同期 macOS Codex 用量提交后 origin/main 快进到 f092a1b，再通过校验过的 Git bundle 将服务器 main 从 20e7a92 快进；未覆盖或刷新芭蕾课程数据
local visual verification: 1280px 真实周简报中动态周数与“第 / 周”同一行，日期显示 07.27–08.02；375px 可用宽度下弹窗左右边界均在视口内，画布保持 1280×1710
server verification: scripts/check.py 与 nginx -t 全部通过；版本为 1.0.9.03，课程同步、完整同步和自动抢课 service 均保持 inactive
safety: 仅部署静态脚本、模板坐标和文档；未访问闻道、未运行课程同步、未启动自动抢课，也未提交预约、候补、取消或转课
```

2026-08-03 已部署芭蕾周简报龙藏体：

```text
deployed source commit: 04c7582 Use Long Cang for ballet weekly brief
version: 1.0.9.04
changes: 周简报动态周数、纯数字日期、次数、时长和课程名改用 Long Cang（龙藏体），并增加同色轻量圆润描边；底图固定标题与指标名继续保留，不重绘
asset cache: styles.css?v=239；app.js?v=197；LongCang-Weekly.woff2 为 53112 bytes，完整 TTF、子集字符清单和 OFL 许可保留
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260803-233322-ballet-week-long-cang/dash-data.tgz
runtime data stash: 56ddaeaddd4fa3f0948d7e55d81c48e2f4ed935b（部署后保留；服务器权威 dash/data 已恢复，project-meta.* 按新版本重新生成）
deployment path: origin/main 快进到 04c7582，再通过校验过的 Git bundle 将服务器 main 从 c99ec5b 快进；未覆盖或刷新芭蕾课程数据
local visual verification: 1280×720 与 390×844 真实弹窗均生成成功，龙藏体与轻描边已应用；画布保持 1280×1710，纯数字日期与周数基线未变，375px 可用宽度下无横向溢出
server verification: scripts/check.py 与 nginx -t 全部通过；线上 styles.css?v=239、app.js?v=197 与 LongCang-Weekly.woff2 引用存在，字体文件为有效 WOFF2；未登录入口 / 登录页 / 样式 / 字体为 302 / 200 / 200 / 200，nginx、认证与三个相关 timer 均 active，课程同步、完整同步和自动抢课 service 均 inactive
safety: 仅部署静态样式、脚本、字体素材和文档；未访问闻道、未运行课程同步、未启动自动抢课，发布时三项 service 无新增日志，也未提交预约、候补、取消或转课
```

2026-08-08 已部署周日自动抢课新增两项目标：

```text
deployed source commit: a12f2e4 Add Sunday ballet booking targets
version: 1.0.9.05
changes: 在原五项目标上新增周日 19:00–20:00 软开与 20:00–21:30 芭蕾 L1，均为大教室且不限老师；七项目标继续可预约则预约、可排队则候补
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260808-ballet-sunday-targets-hdOzfG（完整 dash/data、变更前配置、私有幂等状态与公开状态）
runtime data stash: 6c4ace23ae0b6e4eba2fad1684c72afd279e8ef5（部署后保留；服务器权威 dash/data 已恢复，project-meta.* / project-status.* 与自动抢课公开状态按新版本重新生成）
deployment path: origin/main 快进到 a12f2e4，再通过校验过的 Git bundle 将服务器 main 从 793484e 快进；服务器 GitHub remote 已按机器规则改为 SSH 443，因服务器无 GitHub 私钥，本次未使用 GitHub HTTPS 拉取
preview verification: 下次执行为 2026-08-09 14:20，新增目标日期均为 2026-08-16；公开状态共 7 项，顺序为周日 L1、周五 L1、周二 L1、周日软开、周五软开、周二软开、周四软开；累计仍为 1 次运行、4 次预约、1 次候补
server verification: 17 项 Fast Path 测试、scripts/check.py 与 nginx -t 全部通过；timer enabled / active，下一次 2026-08-09 14:19:35，service inactive；未登录首页 / 自动抢课状态 / Blog 为 302 / 401 / 200
safety: preview 仅在本地读取配置与私有幂等状态并发布脱敏计划，不加载凭据、不访问闻道、不增加运行或成功计数；未手动启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-08 已部署自动抢课课程 / 按钮原子绑定修复：

```text
deployed source commit: dbb098e Fix ballet course button binding
version: 1.0.9.06
changes: 普通预约不再复用展示层已排序课程后与源顺序按钮 zip；新 BookingTimetableParser 在每个 .classtable 课程块内一次解析并原子绑定课程事实与按钮，Fast Path 复用同一入口
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260808-090136-ballet-button-binding（完整 dash/data、变更前配置、自动抢课私有状态与公开状态）
runtime data stash: 8a17211f93e215ee0d341066ddbb1e709c381e77（部署后保留；服务器权威 dash/data 已恢复，project-meta.* 按新版本重新生成）
deployment path: origin/main 快进到 dbb098e，再通过校验过的增量 Git bundle 将服务器 main 从 ffd9294 快进；Fast Path timer 在部署窗口内停止，代码、运行数据和私有状态均有独立备份
fixture verification: 普通预约与 Fast Path 共 24 项测试通过；小教室戴俊瑶 L1.5 / 大教室王嘉豪 L1 同时段以两种源顺序测试，目标大教室 L1 始终取得自身合成 courseid / classtableid；1000 次双课程块解析平均约 0.34 ms
live session verification: 2026-08-08 09:02:58 使用 host-bound Session 只读 GET 8 月 9 日课表；真实源顺序为小教室 L1.5 后接大教室 L1，展示排序反转为大教室 L1 在前；新解析器仍唯一命中大教室 L1、两个课程块按钮互异且各自在块内完成 contract 校验，requestsMade=1、mutationAttempts=0
timer recovery: 首次恢复 Persistent timer 时于 09:03:36 立即补触发一次 execute；周六 outside_window 门禁在同一秒、构造 Wenda source 和任何网络 / mutation 前以 exit 4 拒绝。该通用错误路径短暂覆盖的私有 / 公开运行状态已从上述部署前备份完整恢复，随后 reset-failed 并再次启动 timer；恢复后累计 totalRuns / totalBooked / totalWaitlisted 与 lastRun 仍为 1 / 4 / 1 和 8 月 2 日 success
server verification: scripts/check.py、24 项预约测试与 nginx -t 全部通过；服务器 HEAD=dbb098e，timer enabled / active、下一次 2026-08-09 14:19:35，service inactive / dead；未登录首页 / 自动抢课状态 / Blog 为 302 / 401 / 200
safety: 生产验证只执行一次闻道课表 GET，没有调用资格 / 规则 POST 或 do_addbook；补触发被 outside_window 在网络前拒绝，恢复状态后没有新增运行、预约、候补、取消或转课
```

2026-08-08 已部署闻道单课取消 runner：

```text
deployed source commit: 8e35f0f Add safe ballet cancellation runner
version: 1.0.9.08
changes: 新增 cancel_ballet.py / run_ballet_cancellation.sh；单次只处理一节精确活动预约，校验官方取消 contract，dry-run 非变更预检，execute 最多一次 do_cancel 并以实时预约消失作为成功依据
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260808-093251-ballet-cancellation（完整 dash/data）
runtime data stash: 67ca5264c7486df1e9c18bdd65647895e4abecc2（部署后保留；服务器权威 dash/data 已恢复，project-meta.* 按新版本重新生成）
protocol verification: 使用服务器 host-bound Session 对官方预约索引与历史详情做 GET-only 诊断；确认 check_cancelrules 路径依次绑定 storeId / bookingRecordId，do_cancel 路径绑定 storeId 且 POST bookid 为同一 bookingRecordId；诊断未输出 ID 值、Cookie、响应正文或凭据痕迹
production dry-run: 当前无活动预约；对明确不存在的合成目标运行新 runner，返回 preflight_failed / not_booked，requestsMade=1、postsMade=0、mutationAttempts=0，证明 Session 注入、隔离单元、输入解析和活动预约读取路径正常，未进入规则 POST 或取消 mutation
server verification: 9 项取消专项测试与普通预约 / Fast Path 合计 33 项测试、scripts/check.py、shell 语法和 nginx -t 全部通过；runner 权限 0775，服务器 HEAD=8e35f0f；未登录 Dash / 自动抢课状态 / Blog 为 302 / 401 / 200
automation state: 自动抢课 timer 全程未停止或重启，保持 enabled / active、下次 2026-08-09 14:19:35，service inactive；累计 totalRuns / totalBooked / totalWaitlisted 仍为 1 / 4 / 1
safety: 本次所有闻道协议诊断均为 GET；生产 runner 验收只执行 1 个预约索引 GET。没有调用 check_cancelrules、do_cancel、do_addbook，也没有新增预约、候补、取消、转课或支付
```

2026-08-09 已部署自动抢课两项目标替换：

```text
deployed source commit: b4f7f1b Update Sunday ballet booking targets
version: 1.0.9.10
changes: 自动抢课只保留 2026-08-16 周日大教室 17:30–19:00 芭蕾 L1 与 19:00–20:00 肌肉素质，均不限老师；此前七项目标全部退出配置
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260809-ballet-two-targets-VI9Tez（完整 dash/data、变更前配置、私有抢课状态与公开状态）
runtime data stash: predeploy-ballet-two-targets-20260809（部署后保留；服务器权威 dash/data 已恢复，自动抢课 fallback 与 project-meta.* / project-status.* 按新版本重新生成）
deployment path: origin/main 快进到 b4f7f1b，再通过校验过的 Git bundle 将服务器 main 从 0fc3a46 快进；Fast Path timer 在代码切换窗口内停止并由失败保护恢复，未触发 service
preview verification: 无网络 preview 发布的下一次执行为 2026-08-09 14:20，两项目标日期均为 2026-08-16；累计保持 1 次运行、4 次预约、1 次候补
server verification: 33 项预约 / Fast Path / 取消测试、scripts/check.py 与 nginx -t 全部通过；timer enabled / active、下一次 2026-08-09 14:19:35，service inactive；未登录首页 / 自动抢课状态 / Blog 为 302 / 401 / 200
safety: preview 仅读取配置与私有幂等状态并发布脱敏计划，不加载凭据、不访问闻道、不增加运行或成功计数；未手动启动自动抢课 service，也未提交预约、候补、取消或转课
```

2026-08-09 已部署自动抢课教室优先级与手动预约数据刷新：

```text
deployed source commit: ef53cd1 Fix ballet room fallback priority
version: 1.0.9.12
changes: 周日 17:30 芭蕾 L1 与 19:00 肌肉素质不再固定教室；同一日期、课型 / 等级和时间先在大教室中唯一匹配，大教室为 0 节时再在小教室中唯一匹配，优先层多条时继续失败关闭
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260809-ef53cd1-ballet-room-fallback（完整 dash/data、私有 Fast Path 状态与公开状态）
deployment path: origin/main 与服务器 main 从 b996c4f 快进到 ef53cd1；恢复服务器权威运行数据后刷新 project-meta，并从原私有状态发布新规则 preview
production dry-run: 用 2026-08-09 14:19:50 作为非变更目标窗口读取 2026-08-16 课表；两节目标均唯一选择小教室并返回 already_booked，requestsMade=1、mutationAttempts=0，没有调用 do_addbook
ballet refresh: Owner 已手动预约后启动一次既有 maxnow-ballet-sync.service；Result=success、ExecMainStatus=0，dataAsOf=2026-08-09T14:50:08+08:00，两条 upcoming 均为小教室 booked
server verification: 33 项预约 / Fast Path / 取消测试、scripts/check.py 与 nginx -t 通过；timer enabled / active、下一次 2026-08-16 14:19:35，service inactive；未登录首页 / 自动抢课状态 / Blog 为 302 / 401 / 200
safety: dry-run 与芭蕾刷新均未执行预约、候补、取消或转课 mutation；页面刷新只使用既有 GET-only 同步入口
```

2026-08-14 已部署实际上课历史空老师归一化：

```text
deployed source commit: c370033 Fix missing ballet attendance teacher
version: 1.0.9.13
changes: 实际上课历史的老师字段为空时按 Owner 确认口径补为李俊；闻道明确姓名与手工补录保持原值，未来课表、当前预约和候补不套用默认老师；Dashboard 同步与实时上课查询共用该规则
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260814-ballet-missing-teacher/dash-data.tgz
runtime data stash: predeploy-ballet-missing-teacher-20260814（部署后保留；服务器权威 dash/data 已从备份恢复，project-meta.* / project-status.* 按新版本重新生成）
deployment path: origin/main 与服务器 main 从 bff083d 快进到 c370033；服务器 GitHub remote 保持 SSH 443
live verification: 2026-08-14 22:47 变更前实时 GET 返回 9 条闻道历史，其中 4 条明确为李俊、1 条老师为空；部署后既有 rolling GET-only 同步 Result=success / ExecMainStatus=0，dataAsOf=2026-08-14T22:52:51+08:00，8 月 7 日 19:45 芭蕾 L1 显示李俊，汇总为李俊 7 节 / 510 分钟、空老师 0 条；22:54 独立实时查询同样返回李俊
server verification: 27 项同步 / 实时查询测试和 scripts/check.py 通过；nginx -t 通过，nginx / maxnow-auth 与 rolling / full / Fast Path 三个 timer 均 active；未登录首页 / ballet.json 为 302 / 401
safety: 部署和验收只运行闻道 GET-only 上课查询与既有只读同步，没有调用预约规则 POST 或任何预约、候补、取消、转课 mutation
```

2026-08-14 已部署 8 月 7 日课程老师校正：

```text
deployed source commit: 91aca72 Correct Aug 7 ballet teacher
version: 1.0.9.14
changes: 将 2026-08-07 19:45–21:15 芭蕾 L1 的历史老师明确校正为张瀚泽；其他空老师历史仍默认李俊，未来课表、当前预约和候补不套用历史校正；Dashboard 同步与实时上课查询共用该例外
runtime data backup: /home/ubuntu/maxnow-deploy-backups/20260814-aug7-teacher/dash-data.tgz
runtime data stash: predeploy-aug7-teacher-20260814（部署后保留；服务器权威 dash/data 已从备份恢复，project-meta.* / project-status.* 按新版本重新生成）
deployment path: origin/main 与服务器 main 快进到 91aca72；服务器 GitHub remote 保持 SSH 443
live verification: 既有 rolling GET-only 同步 Result=success / ExecMainStatus=0，dataAsOf=2026-08-14T23:05:37+08:00；8 月 7 日目标记录显示张瀚泽，老师汇总为李俊 6 节 / 420 分钟、张瀚泽 2 节 / 180 分钟、王嘉豪 2 节 / 150 分钟、戴俊瑶 1 节 / 90 分钟；23:06:19 独立实时查询同样返回张瀚泽
server verification: 28 项同步 / 实时查询测试和 scripts/check.py 通过；部署前后运行数据均有独立备份
safety: 部署和验收只运行闻道 GET-only 上课查询与既有只读同步，没有调用预约规则 POST 或任何预约、候补、取消、转课 mutation
```

2026-08-16 已部署自动抢课长期周规则：

```text
deployed source commit: e252e71 Add recurring weekly ballet booking rules
version: 1.0.10.00
changes: 周日 14:20 放课后动态扫描周一至周六全天，处理所有标准芭蕾 L1 与精确“软开”；周日、软开专项和软开-胯排除，教室保持大教室优先 / 小教室兜底，服务上限提升至 600 秒
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-weekly-rules（完整 dash/data、Fast Path 私有 / 公开状态与变更前 service）
preview verification: 无网络 preview 发布 2026-08-17 至 2026-08-22 共 12 条长期规则，planMode=weekly-rules；保留变更前 totalRuns=2 / totalBooked=4 / totalWaitlisted=1
server verification: 87 项芭蕾测试、scripts/check.py、systemd-analyze verify 与 nginx -t 通过；TimeoutStartUSec=10min，timer enabled / active / waiting，正式下一次触发为 2026-08-16 14:19:35
timer recovery: 13:18 恢复 timer 时发生一次即时触发；outside_window 在加载凭据、任何网络与 mutation 前以 exit 4 拒绝。私有 / 公开状态随后从部署前备份恢复并按新规则重新 preview，service reset-failed 后为 inactive / dead，timer 的正式触发不变
safety: 部署验收只执行放课前 6 个日期的实时 GET-only 查询与无网络 preview；未手动执行 Fast Path execute，恢复 timer 的即时触发未加载凭据、未访问闻道且未提交预约、候补、取消或转课
```

2026-08-16 13:29 已部署长期周规则时间窗与优先级收口：

```text
deployed source commit: a5fbdfa Refine recurring ballet booking windows
version: 1.0.10.01
changes: 周一至周五仅处理 18:40（含）后开始的课，周六全天；软开只接受精确“软开 / 软开课”，L1 可命中“芭蕾L1-入门”；提交顺序先全部 L1、再全部软开，每类先周六、再周一至周五
live naming evidence: 2026-08-16 13:24:58 单次 GET 确认标准名称“软开课”、专项名称“软开专项【前后腿】”、L1 名称“芭蕾L1-入门”；查询未触发预约或候补
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-weekly-window-priority（完整 dash/data 与 Fast Path 私有 / 公开状态）
preview verification: 12 条规则按 6 条 L1 后接 6 条软开发布；每层顺序为周六、周一、周二、周三、周四、周五；工作日显示 18:40 后，周六显示全天；totalRuns / totalBooked / totalWaitlisted 保持 2 / 4 / 1
server verification: 87 项芭蕾测试、scripts/check.py 与 nginx -t 通过；timer active / waiting，正式下一次触发 2026-08-16 14:19:35，service inactive / dead，TimeoutStartUSec=10min
safety: 部署只执行一次今天课表 GET 与无网络 preview；未运行 execute，未提交预约、候补、取消或转课
```

2026-08-16 13:40 已部署抢课后即时刷新：

```text
deployed source commit: 23789f0 Refresh ballet panel after fast booking
version: 1.0.10.02
changes: Fast Path unit 的 OnSuccess / OnFailure 均触发 maxnow-ballet-sync.service；真实执行结束后立即用既有 GET-only rolling 同步刷新芭蕾面板，刷新结果不覆盖抢课结果
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-post-booking-refresh（完整 dash/data 与变更前 Fast Path service）
server verification: systemd-analyze verify、scripts/check.py 与 nginx -t 通过；systemctl show 确认 OnSuccess / OnFailure 均为 maxnow-ballet-sync.service
timer state: active / waiting，下一次正式触发仍为 2026-08-16 14:19:35；Fast Path 与 rolling sync service 均保持 inactive / dead
safety: 部署未停止或重启 timer，未手动启动 Fast Path 或 rolling sync，未访问闻道，也未提交预约、候补、取消或转课
```

2026-08-16 13:53 已部署课程计划 1:2 与代抢微型课表：

```text
deployed source commit: 7cb4862 Compact ballet booking plan layout
version: 1.0.10.03
changes: 课程预约 / 抢课桌面宽度改为 1fr / 2fr；12 条长期周规则按周一至周六六列微型课表展示，周六标记先抢；上次结果移到下方紧凑横排
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-booking-mini-timetable（完整 dash/data）
browser verification: 1920 / 1280px 外层宽度比精确为 2、同排卡同顶同底；860px 上下堆叠；390px 微型课表两列；全部无整页横向溢出，控制台无错误
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=240、app.js?v=202 和微型课表渲染入口已在部署目录生效
automation state: Fast Path timer 保持 active / waiting，下一次仍为 2026-08-16 14:19:35；Fast Path 与 rolling sync service 均 inactive / dead
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步、未执行预约、候补、取消或转课
```

2026-08-16 14:08 已部署代抢与上次结果统一微型课表：

```text
deployed source commits: 9deb3bb Polish ballet booking timetables + 206bcad Refresh project metadata
version: 1.0.10.04
changes: 代抢与上次抢课结果统一为居中微型课表；目标格显示 8px 的优先 01–12，结果格按日期显示课程、时段、执行状态、重试与候补位次；非 L1 / 软开旧结果使用中性蓝灰课程色
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-result-timetable/dash-data.tgz
deployment path: 本地 origin/main 快进到 206bcad 后生成增量 Git bundle，服务器 main 从 73569e6 快进；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*
browser verification: 本地 1920 / 860 / 390px 实测目标课表文字居中、优先级 8px；宽屏外层仍为 1:2，860px 单列，390px 两列，全部无横向溢出
production result input: 受保护公开状态保留 2 条上次执行记录，日期、星期、课程与开始时间字段完整，新结果课表可直接按日期分组渲染
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=241、app.js?v=203 已生效；未登录 Dash / 登录页为 302 / 200
automation state: 部署前后 Fast Path 与 rolling sync service 均 inactive / dead；Fast Path timer 未停止或重启，保持 active / waiting，下一次 2026-08-16 14:19:35
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 14:29 已部署课程预约与抢课等宽布局：

```text
deployed source commit: 7d9ae7a Balance ballet course plan columns
version: 1.0.10.05
changes: 课程计划桌面两栏由 1fr / 2fr 恢复为 1fr / 1fr；860px 以下继续单列，代抢与上次结果微型课表内容不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-equal-columns/dash-data.tgz
deployment path: 通过校验过的增量 Git bundle 将服务器 main 从 80ef11e 快进到 7d9ae7a；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*
browser verification: 1920px 两栏均为 759.5px，1280px 均为 458.7px；860px 单列，两栏宽度一致且无横向溢出，控制台无错误
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=242 已生效
automation state: Fast Path 与抢课后 rolling sync 均为 success / inactive；Fast Path timer active / waiting，下次 2026-08-23 14:19:35
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 15:00 已部署三周课程计划与预约摘要收敛：

```text
deployed source commits: e826377 Redesign ballet course plan around three weeks + f30e61d Refresh project metadata for course plan
version: 1.0.10.06
changes: 课程计划顶部按 1:2 展示最近三天预约摘要与上周 / 本周 / 下周周安排，底部抢课助手与上次结果各占一半；下周执行前显示 12 条待抢规则，执行后切换为实际状态；上次结果只保留三项总体数据
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-150023-ballet-three-week-plan/dash-data.tgz
deployment path: 通过增量 Git bundle 将服务器 main 从 cc460ce 快进到 f30e61d；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*
browser verification: 本地 1600px 顶部约 1:2、底部完全等宽；390px 无整页横向溢出，周课表仅内部横向浏览；三周边界、下周 01-12 优先级与控制台均验证正常
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=243、app.js?v=204 已生效；HTTPS 首页 / 登录页 / 受保护 ballet.json 为 302 / 200 / 401
automation state: nginx、maxnow-auth、rolling sync / full sync / Fast Path timers 均 active；三个对应 service 均 inactive；Fast Path 下次触发 2026-08-23 14:19:35
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 15:19 已恢复完整课表并修正周安排重复课程：

```text
deployed source commit: eef9dac Fix ballet schedule accuracy and restore timetable
version: 1.0.10.07
changes: 恢复课程计划下方完整本周时间轴课表；课程预约按完整自然日保留最近三个有课日期并用课表 Owner 状态补齐当天已开始课程；周安排按日期、起止时间和标准课型语义去重，真实课程复用完整课表卡片样式
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-151916-ballet-schedule-accuracy/dash-data.tgz
deployment path: 通过增量 Git bundle 将服务器 main 从 f53ca3f 快进到 eef9dac；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*
production data verification: 2026-08-16 Owner 状态 2 节；2026-08-17 至 2026-08-23 共 9 节，其中 8 节已预约、1 节候补；浏览器使用同一份脱敏生产数据验证预约摘要 6 节、今天两节、下周去重后 9 节
browser verification: 1600px 预约 / 周安排保持约 1:2 且同顶同底，完整时间轴课表恢复；390px 无整页横向溢出，完整课表使用逐日移动卡，周安排仅内部横向浏览；控制台无错误
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=244、app.js?v=205 和 ballet-timetable-grid 已生效；HTTPS 首页 / 登录页 / 受保护 ballet.json 为 302 / 200 / 401
automation state: nginx、maxnow-auth、rolling sync / full sync / Fast Path timers 均 active；Fast Path 下次触发 2026-08-23 14:19:35
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 15:36 已部署课程计划右侧收口与取消状态修正：

```text
deployed source commit: 25ce00a Fix ballet course plan layout
version: 1.0.10.08
changes: 宽桌面课程计划左侧预约占三分之一并贯穿模块；右侧顶部抢课助手 / 上次结果等分，下方周安排占满并按内容高度收口；当天已预约课程退出可取消快照后显示已过可取消时段，课程结束后显示课程已结束
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-1536-ballet-plan-right-stack/dash-data.tgz
runtime data stash: 6156b830c9d335caa9654b12b1edda2e2d2499cc（部署后保留；服务器权威 dash/data 已从备份恢复，project-meta.* / project-status.* 按新版本重新生成）
deployment path: 通过校验过的增量 Git bundle 将服务器 main 从 7612326 快进到 25ce00a；未覆盖或刷新芭蕾课程数据
browser verification: 1600px 下助手 / 结果均为 401px 宽、308px 高且同顶同底，周安排紧接其下并按内容收口；390px 按预约 → 助手 → 上次结果 → 周安排单列，整页无横向溢出，周安排仅内部横向浏览；控制台无错误
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=245、app.js?v=206 和取消状态文案已生效；HTTPS 首页 / 登录页 / 受保护 ballet.json / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling sync / full sync / Fast Path timers 均 active；三个对应 service 均 inactive；Fast Path 下次触发仍为 2026-08-23 14:19:35
safety: 静态 UI 部署未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 已部署周安排时间轴与课程卡统一：

```text
deployed source commit: e875c0d Add time axis to ballet weekly schedule
version: 1.0.10.09
changes: 课程计划右侧改为自然高度的抢课摘要行与周安排；周安排增加左侧真实时间轴并压缩无人上课时段，实际课程复用下方完整课表的课型色、预约 / 候补状态、老师、教室、完整时间和状态元素；无具体时间的待抢规则继续使用日期卡
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-plan-time-axis/dash-data.tgz
deployment path: 通过校验过的 Git bundle 将服务器 main 从 e25d7eb 快进到 e875c0d；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*，未刷新芭蕾源数据
production data verification: 下周 9 节课程，其中 8 节已预约、1 节候补；时间轴包含 10:00–22:00 与压缩的 13:00–18:00 空档，课程按真实分钟位置渲染
browser verification: 1600px 抢课助手 / 上次结果同顶同底且周安排紧接其下；390px 整页无横向溢出，周安排仅内部横向浏览，9 张课程卡均无内容裁切
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=246、app.js?v=207 已生效；HTTPS 首页 / 登录页 / 受保护 ballet.json / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling sync / full sync / Fast Path timers 均 active；三个对应 service 均 inactive；Fast Path 下次触发为 2026-08-23 14:19:35
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 已部署周安排压缩空档时间间距修复：

```text
deployed source commits: c3a5f3d fix: space ballet gap time labels + 37d1456 chore: refresh project metadata
version: 1.0.10.10
changes: 周安排时间列由 50px 放宽为桌面 68px / 移动端 64px，压缩空档由 24px 增高为 38px，13:00–18:00 等范围强制单行显示；课程分钟定位与数据不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-gap-spacing/dash-data.tgz
deployment path: 通过校验过的 Git bundle 将服务器 main 从 1845728 快进到 37d1456；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*，未刷新芭蕾源数据
browser verification: 1280px 时间列 68px、空档 38px、范围标签 48px 单行且整页无溢出；390px 时间列 64px、范围单行、周安排仅内部横向浏览，9 张课程卡保持原位
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=247 已生效；HTTPS 首页 / 登录页 / 受保护 ballet.json / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling sync / full sync / Fast Path timers 均 active；三个对应 service 均 inactive
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 已部署抢课摘要对齐与周安排底注移除：

```text
deployed source commits: aaea3fa fix: align ballet booking summaries + f4fc14a chore: refresh project metadata
version: 1.0.10.11
changes: “上次抢课结果”更名为“本地抢课结果”及 Local Result；抢课助手与本地抢课结果改为等高网格并减少底部留白；移除周安排底部图例、课程数量和状态说明小字
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-summary-align/dash-data.tgz
deployment path: 通过校验过的 Git bundle 将服务器 main 从 698dd45 快进到 f4fc14a；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*，未刷新芭蕾源数据
browser verification: 1920px 下两侧外框均高 214.2px、内部摘要卡均高 123.8px、底部内边距均为 16.7px，周安排底注节点为 0；390px 按预约 → 助手 → 本地结果 → 周安排单列且整页无横向溢出
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=248、app.js?v=208 和“本地抢课结果”文案已生效
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 已部署周安排压缩空档起始刻度：

```text
deployed source commits: a8dce31 fix: simplify ballet gap time label + 28348fd chore: refresh project metadata
version: 1.0.10.12
changes: 周安排压缩空档左侧只显示起始整点，例如 13:00；不再显示 13:00–18:00 范围文案，18:00 继续作为晚间时间轴正常刻度；课程位置、压缩高度和斜纹提示不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-gap-start-label/dash-data.tgz
browser verification: 9 节脱敏课程预览中标签序列为 10:00 / 11:00 / 12:00 / 13:00 / 18:00 / 19:00 / 20:00 / 21:00 / 22:00，压缩带高 38px，没有范围文案且整页无横向溢出
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-16 已部署周安排时间轴收口修复：

```text
deployed source commits: ac23183 fix: trim ballet weekly timeline + 905a974 chore: refresh project metadata
version: 1.0.10.13
changes: 压缩空档只显示 13:00 起始刻度，不再在下沿显示 18:00；时间轴最后一小时按全周最晚课程的准确结束分钟裁短，最后课程 21:15 结束时课表同步收在 21:15
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260816-ballet-timeline-trim/dash-data.tgz
browser verification: 9 节脱敏课程预览标签为 10:00 / 11:00 / 12:00 / 13:00 / 19:00 / 20:00 / 21:00 / 21:15，没有 18:00 或范围文案；最后课程到底边约 15px，整页无横向溢出
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-17 已部署闻道上课历史分页适配与抢课摘要宽度调整：

```text
deployed source commits: 4ed833f Polish ballet booking summary balance + f787d5a Fix paginated ballet attendance sync + 2c86175 Refresh project metadata
version: 1.0.10.15
changes: 抢课助手 / 本次抢课按约 56% / 44% 排布并统一四项居中；闻道上课记录首屏不足累计数时，按官方页面 contract 调用固定 newcheckrecord 分页 POST，摘要只按日期 + 课程名唯一复用私有账本旧详情
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-ballet-pagination-sWWxa4（21 个服务器运行数据文件 + /var/lib/maxnow-ballet 私有状态）
deployment path: 服务器 main 从 1630881f 快进到 2c861755；恢复服务器权威运行数据后重新生成 project-meta.* 并合并 token-usage.*，服务器 HEAD 与 origin/main 一致
server verification: scripts/check.py 全部通过；真实 rolling service Result=success / ExecMainStatus=0，dataAsOf=2026-08-17T00:05:54+08:00，sourceRecords=11、mergedRecords=13、公开上课记录=13、errorCode=null
live verification: 2026-08-17T00:07:17+08:00 独立 wenda-live 上课查询成功；8 月 10–17 日返回 2 条记录，requestsMade=4，证明首屏 + 固定分页 + 范围内详情链路可用
permissions: attendance-ledger.json 部署前后均为 ubuntu:www-data 0600，ubuntu 服务用户可读且 JSON 有效；同步后私有账本 13 条
automation and HTTPS: rolling / full / Fast Path timers、nginx、maxnow-auth 均 active；匿名首页 / 芭蕾数据分别为 302 / 401
safety: 分页 POST 只加载上课历史摘要；部署与验收未启动 Fast Path，也未调用预约、候补、取消或转课 mutation
```

2026-08-17 已部署周安排真实空档与空教室自适应压缩：

```text
deployed source commits: 5f5dd4d fix: compress empty ballet schedule space + f7ad22c chore: refresh project metadata
version: 1.0.10.18
changes: 周安排按上一节真实结束分钟到下一节真实开始分钟压缩整周长空档，并把释放高度分配给有课时段；当天整日无课的单间教室列自适应收窄，有课教室获得更多宽度
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-ballet-empty-space/dash-data.tgz；部署 stash predeploy-ballet-empty-space-20260817 保留
deployment path: origin/main 与服务器 main 从 3df5720 快进到 f7ad22c；恢复服务器权威 dash/data 后分别重新生成 project-status.* / project-meta.*，未刷新芭蕾课程数据
browser verification: 9 节脱敏课程在 2250px / 1440px 桌面均无课程裁切或整页溢出，860px / 390px 只在周安排内部横向浏览；标签保持 10:00 / 11:00 / 12:00 / 13:00 / 19:00 / 20:00 / 21:00 / 21:15
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=252、app.js?v=213 生效；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-17 已部署训练记录默认展示全部：

```text
deployed source commits: d5ec035 fix: default ballet training to all records + 55b5fad chore: align project metadata after rebase
version: 1.0.10.19
changes: 芭蕾训练记录初次打开、页面刷新和无效范围回退均默认选择“全部”；主值、课程类型、级别、老师、历年趋势与历史使用完整记录口径，本月 / 今年仍可手动切换
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-ballet-training-default-all/dash-data.tgz；部署 stash predeploy-ballet-training-default-all-20260817 保留
browser verification: 本地真实 DOM 确认全部按钮 is-active / aria-pressed=true、全部上课与历年上课节数同步；切换本月正常，刷新恢复全部，整页横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；app.js?v=214 生效；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验证未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-17 已部署 7 月 30 日软开课老师校正：

```text
deployed source commits: 616fee5 fix: correct July 30 ballet teacher + 23efc18 chore: finalize project metadata
version: 1.0.10.20
changes: 将 2026-07-30 18:45–19:45 软开课的历史老师精确校正为王嘉豪；规则按日期、起止时间和标准课程名唯一命中，只作用于历史公开记录与老师聚合
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-ballet-july30-teacher/dash-data.tgz + maxnow-ballet-private.tgz；部署 stash predeploy-ballet-july30-teacher-20260817 保留
verification: 部署前公开数据与私有账本均唯一命中 1 条、老师为李俊；33 项同步 / 实时查询测试与 scripts/check.py 通过；GET-only rolling 同步 Result=success / ExecMainStatus=0 后，dataAsOf=2026-08-17T23:16:59+08:00，公开记录唯一命中并显示王嘉豪
aggregate result: 李俊由 6 节 / 420 分钟调整为 5 节 / 360 分钟；王嘉豪由 2 节 / 150 分钟调整为 3 节 / 210 分钟；其他老师统计不变
automation and HTTPS: rolling / full / Fast Path timers、nginx、maxnow-auth 均 active；匿名首页 / 登录页 / 芭蕾数据为 302 / 200 / 401
safety: 部署与验收只启动既有 GET-only rolling 同步；未启动 Fast Path，未执行预约、候补、取消或转课 mutation
```

2026-08-17 已部署周安排冗余时间标签移除：

```text
deployed source commits: 79fec93 fix: remove redundant weekly timeline labels + f6a6a5f chore: finalize project metadata
version: 1.0.10.21
changes: 周安排左侧时间轴移除压缩空档起始 `13:00` 与底部收口 `21:15`；普通整点、课程卡完整起止时间、压缩斜纹和末课结束处精准收口保持不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-ballet-week-labels/dash-data.tgz；部署 stash predeploy-ballet-week-labels-20260817 保留
browser verification: 使用线上脱敏 9 节课数据确认时间轴只剩 10:00 / 11:00 / 12:00 / 19:00 / 20:00 / 21:00；压缩段与终点 span 数均为 0，课程卡完整时间保留，底部间距约 14.67px，页面横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；app.js?v=215 生效；匿名首页 / 登录页 / 芭蕾数据为 302 / 200 / 401
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署完整课程表一小时卡密度优化：

```text
deployed source commit: 8b8b9cc chore: align project metadata after merge（功能提交 8f57213）
version: 1.0.10.28
changes: 完整 60 分钟课程不再进入短课紧凑模式，并提高宽屏分钟刻度；一小时卡恢复标准字号、内边距和信息层级，不足 60 分钟的短课继续紧凑显示，长空档仍独立压缩
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-161110-ballet-hour-card-density/runtime-data.tgz；部署 stash predeploy-ballet-hour-card-density-20260823-161110 保留
browser verification: 2048 / 1920 / 1501 / 1500 / 1101 / 390px 共 55 张脱敏课程卡无内容裁切；桌面课表与整页横向溢出均为 0，晚间一小时卡视觉间距正常
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=254、app.js?v=218 生效；服务器 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署抢课摘要高度与文字居中优化：

```text
deployed source commit: 4f5ccc5 fix(ballet): compact booking summaries
version: 1.0.10.29
changes: “抢课助手 / 本次抢课”内部指标卡统一为 96px 最小高度和标题 / 数值 / 说明三行网格，两侧外框同步缩短约 16px，短说明与换行说明均围绕卡片中心排列
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-162328-ballet-booking-summary-height；部署 stash predeploy-ballet-booking-summary-height-20260823-162328 保留
browser verification: 1920 / 1501 / 1500 / 1280 / 860 / 390px 整页横向溢出均为 0；桌面两侧外框 top / bottom / height 差值均为 0，7 张指标卡等高，文字组中心最大偏差 3px
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=255 生效；服务器 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已按 Owner 反馈恢复完整课程表紧凑高度：

```text
deployed source commit: eac742e fix(ballet): restore compact hour cards
version: 1.0.10.30
changes: 撤回完整一小时课程增高方案，恢复原宽屏分钟刻度；60 分钟及以下课程重新使用 10px 课程名、8px 老师 / 人数 / 时间和紧凑间距，1101–1800px 将完整时间与状态上下排列，90 / 120 分钟课程继续按真实时长更高
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-163212-ballet-compact-hour-cards；部署 stash predeploy-ballet-compact-hour-cards-20260823-163212 保留
browser verification: 2048px 下一小时卡约 75px、90 分钟约 115px；1920px 下一小时约 79px、90 分钟约 120px；2048 / 1920 / 1801 / 1800 / 1501 / 1500 / 1101 / 390px 共 55 张课程卡的课程名、老师、完整时间和状态无裁切，整页横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=256、app.js?v=219 生效；服务器 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署一小时卡仅缩小次级数字信息：

```text
deployed source commits: a65b903 fix(ballet): shrink compact secondary details only + 15c371a chore: refresh project metadata
version: 1.0.10.33
changes: 60 分钟及以下课程仅把报名 / 容量 / 全班排队人数行和完整起止时间缩至 6.5px；课程名、老师和状态标签恢复继承同轨 90 分钟课程的字号、最小高度与横向内边距，状态继续位于时间下方独占底行，卡片高度和课表时间尺度不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-180113-ballet-compact-secondary-only
browser verification: 当前完整课表 23 张一小时紧凑卡在 2048 / 1920 / 1800 / 1501 / 1500 / 1101px 下课程名 11px、老师与状态文字 9px、状态标签 min-height 16px / padding-inline 5px，与同轨 90 分钟卡完全一致；人数 / 排队行和时间均为 6.5px，全部内容无裁切，桌面断点与 390px 整页横向溢出均为 0
server verification: 18:00 计划内 rolling 只读同步先自然完成为 success / 0 后再部署；scripts/check.py 与 nginx -t 全部通过，styles.css?v=259 生效，服务器 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据为 302 / 200 / 401
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 部署未手动启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课；ballet.json / ballet.js 备份恢复后哈希一致
```

2026-08-23 已部署全量一小时紧凑卡复用修复：

```text
deployed source commit: 51ccd58 fix(ballet): unify compact timetable cards
version: 1.0.10.32
changes: 撤回仅针对“已预约”的局部补丁；完整课程表全部 60 分钟及以下课程统一复用 8px 课程名、6.5px 老师 / 人数 / 时间 / 状态变量，可约、可排队、已满、已预约等所有状态都固定在完整时间下方独占一行，卡片高度和课表分钟刻度不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-165635-ballet-shared-compact-layout；部署 stash predeploy-ballet-shared-compact-layout-${stamp} 保留
browser verification: 当前完整课表 23 张一小时紧凑卡覆盖 attended / available / booked / cancelled / full / past / queue_available 七类状态；2048 / 1920 / 1800 / 1501 / 1500 / 1101px 下全部计算字号为 8px / 6.5px、时间与状态为统一纵向底栏、所有内容无裁切，390px 移动布局与全部桌面断点整页横向溢出均为 0
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=258 生效；服务器功能提交 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据为 302 / 200 / 401
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课；ballet.json / ballet.js 部署前后哈希一致
```

2026-08-23 已部署一小时紧凑卡字体与已预约底行优化：

```text
deployed source commit: 91b30d6 fix(ballet): separate booked compact status
version: 1.0.10.31
changes: 保持完整课表与一小时卡紧凑高度不变；60 分钟及以下课程改为 9px 课程名、7px 老师 / 人数 / 时间，正式预约状态从时间右侧移到卡片最底部左对齐独占一行
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-164426-ballet-compact-booked-row；部署 stash predeploy-ballet-compact-booked-row-20260823-164426 保留
browser verification: 2048 / 1920 / 1800 / 1501 / 1500px 下一小时正式预约卡均为 column 底栏，时间与状态不在同一行，状态距卡片底边约 3.7px；23 张一小时卡统一为 9px / 7px，关键内容无裁切，整页横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=257 生效；服务器 HEAD 与 origin/main 一致；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署周安排课程人数隐藏：

```text
deployed source commit: 5a4f96a chore: refresh project metadata（功能提交 1344b53）
version: 1.0.10.27
changes: “课程计划 / 周安排”统一隐藏报名人数、容量和全班候补人数，只保留课程、老师、时间及个人预约 / 候补状态；下方完整课程表继续展示人数统计
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-1605-ballet-plan-hide-counts/dash-data
browser verification: 线上当前周 6 张周安排真实课程卡的人数 / 排队总人数节点均为 0；下方完整课表仍有 62 个人数节点和 22 个排队人数节点；整页横向溢出为 0
server verification: scripts/check.py 与 nginx -t 全部通过；app.js?v=217 生效；服务器 HEAD 与 origin/main 一致
automation state: rolling / full / Fast Path timers 均 active；Fast Path service inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署 Fast Path 芭蕾 L1.5 长期规则：

```text
deployed source commit: 2b6ed10 chore: finalize L1.5 project metadata
version: 1.0.10.24
changes: 在原有周一至周五 18:40 后、周六全天的规则中加入标准芭蕾 L1.5；课程层顺序为 L1 → L1.5 → 软开 / 软开课，日期、老师、教室、候补与失败关闭边界不变
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-140009-ballet-fast-l15；部署 stash predeploy-ballet-fast-l15-20260823-140009 保留
preview verification: 生产安全计划共 18 个槽位，按 6 条 L1、6 条 L1.5、6 条软开排列；保留累计运行 / 预约 / 候补 3 / 12 / 2
live dry-run: 受保护 transient unit 完成 24 次课表 GET，status=success、mutationAttempts=0；14:20 放课前没有发现匹配记录，该空结果不代表课程不可用
server verification: scripts/check.py 与 nginx -t 通过；HEAD 与 origin/main 均为 2b6ed10；匿名首页 / 登录页 / Fast Path 状态为 302 / 200 / 401
automation state: Fast Path timer 为 enabled / active，下一次仍为 2026-08-23 14:19:35；Fast Path service 为 inactive，验收未手动启动 execute
safety: preview 不加载凭据；live dry-run 仅访问课表并保持 mutationAttempts=0，未执行预约、候补、取消或转课 mutation
```

2026-08-23 已补抢 Fast Path 漏掉的周六 L1.5 并刷新芭蕾数据：

```text
target: 2026-08-29 15:30–17:00，芭蕾L1.5 - 入门+，徐老师，大教室
preflight: 受保护 booking runner 实时唯一匹配为 ready，mutationAttempts=0
execute: Owner 明确要求补抢后只提交一次；status=booked、bookingStatus=booked、mutationAttempts=1
independent verification: 2026-08-23 14:31:11+08:00 实时 bookings 再次唯一确认目标为 booked
dashboard refresh: maxnow-ballet-sync.service Result=success / ExecMainStatus=0；dataAsOf 与 lastSuccessAt 为 2026-08-23T14:31:23+08:00，cacheState=fresh
public result: upcoming.records 与 timetable.days 均包含该课并显示 bookingStatus / availability=booked；匿名 ballet.json 继续返回 401
remaining issue: 14:20 日期页在出现任意匹配目标后过早停止刷新，可能漏掉同日稍后发布的 L1.5；修复已记录到 ROADMAP Now，本次未热改 Fast Path
```

2026-08-23 已部署 Fast Path 分批放课修复与整批速度优化：

```text
deployed source commit: 89aa514 chore: refresh project metadata（功能提交 d44a771）
version: 1.0.10.26
changes: 第一轮课表后立即处理已发现 L1；后台在放课后第 2 / 6 / 10 秒以最多 2 路 GET 刷新六个日期，稳定快照补齐稍后发布课程；unknown mutation 不重复 POST，统一核验未命中后于第 0.8 / 2 / 4 秒限定日期只读复核
runtime and private backup: /home/ubuntu/maxnow-deploy-backups/20260823-150939-ballet-fast-progressive
fixture verification: Fast Path 22 项、全芭蕾 96 项通过；分批 fixture 最终发现 18 节且全部 L1.5 先于软开，未知候补第三次可见时仍只有一次对应 mutation
live dry-run: 受保护 transient unit 读取下一轮六个日期共 24 次，status=success、records=0、mutationAttempts=0、criticalPathMilliseconds=12985；空记录只表示 2026-08-30 放课前下一轮课程尚未发布
state preservation: totalRuns=4、lastAttemptAt=2026-08-23T14:20:26+08:00 保持不变；未覆盖今天真实 Fast Path 账本
server verification: scripts/check.py、nginx -t 通过；匿名 Fast Path 状态为 401，nginx active
automation state: timer enabled / active，下次 2026-08-30 14:19:35；Fast Path service inactive，部署未启动 execute
safety: preview 不加载凭据；live dry-run mutationAttempts=0，未执行预约、候补、取消或转课 mutation
```

2026-08-23 已部署 Fast Path 工作日李俊老师优先级：

```text
deployed source commit: dbb32c5 Prioritize Li Jun in weekday ballet booking
version: 1.0.11.04
changes: 课程层继续为 L1 → L1.5 → 软开；每层改为周六全部、工作日李俊（老师空白按李俊）、工作日其他老师，各组内保留原日期和开始时间顺序；周六不按老师分层，教室、候补、幂等和 mutation 协议不变
runtime and private backup: /home/ubuntu/maxnow-deploy-backups/20260823-192951-ballet-teacher-priority
fixture verification: Fast Path 23 项通过；覆盖周六不分老师、工作日空老师按李俊、李俊小教室优先于其他老师大教室、无李俊时兜底其他老师
live dry-run: 受保护 transient unit 完成 24 次课表 GET，status=success、records=0、mutationAttempts=0、totalMilliseconds=13230；空记录只表示下一轮课程尚未发布
state preservation: totalRuns=4、totalBooked=17、totalWaitlisted=5 保持不变；preview 未写入真实运行计数
server verification: scripts/check.py、nginx -t 通过；HEAD 与 origin/main 均为 dbb32c5；匿名首页 / app.js?v=223 / Blog 为 302 / 302 / 200
automation state: Fast Path timer enabled / active，下次 2026-08-30 14:19:35；Fast Path service inactive，部署未启动 execute
safety: preview 不加载凭据；live dry-run mutationAttempts=0，未执行预约、候补、取消或转课 mutation
```

2026-08-17 已部署上课历史紧凑悬浮层：

```text
deployed source commits: edcda1e feat: replace ballet history drawer with modal + babd9cb chore: finalize project metadata
version: 1.0.10.22
changes: 历史卡底部整宽“查看更多”改为标题区紧凑“全部记录”按钮；完整历史在当前页面中央的限高浮层打开，课程列表只在浮层内部纵向滚动，不再使用整页高右侧抽屉
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260817-233949-ballet-history-modal/dash-data.tgz；部署 stash predeploy-ballet-history-modal-20260817-233949 保留
deployment path: 服务器 main 从 d417e5c 快进到 babd9cb；恢复服务器权威 dash/data 后重新生成 project-status.* / project-meta.*，未刷新芭蕾课程数据
browser verification: 1280×720 下按钮宽约 83px、高 30px并位于历史标题区；浮层 760×518px 居中，列表 clientHeight 401px / scrollHeight 1850px；390×844 下浮层左右至少保留 10px、内部列表可滚动，桌面与手机均无整页横向溢出
server verification: scripts/check.py 与 nginx -t 全部通过；styles.css?v=253、app.js?v=216 生效；匿名首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: rolling / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 静态 UI 部署和验收未访问闻道、未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-23 已部署芭蕾周简报动态周期收尾：

```text
deployed source commit: f14ebbc Generate ballet briefs after weekly closeout
version: 1.0.11.00
changes: 周简报不再按固定周日时刻结算；脱敏 read model 发布每周期最后一节结束、+10 分钟刷新和 +20 分钟生成时间，浏览器到点自动生成或下次进入补生成，PNG 仍不上传服务器
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260823-1826-ballet-dynamic-closeout/dash-data.tgz；部署 stash deploy-ballet-dynamic-closeout 保留
production cycle proof: 2026-08-17 周期最后一节 2026-08-22 12:30，refreshAt=12:40，generateAt=12:50；下一周期当前最后一节为 2026-08-29 17:00，对应 17:10 / 17:20
automation proof: maxnow-ballet-week-closeout.timer enabled / active，首次 2026-08-23 18:30 自动触发，service Result=success / ExecMainStatus=0，输出 already_refreshed，下一次 18:35
read-only refresh: maxnow-ballet-sync.service Result=success / ExecMainStatus=0，dataAsOf=2026-08-23T18:26:37+08:00，发布 weeklyBrief 周期契约
verification: 本地 29 项同步测试、5 项 closeout 测试、全仓 scripts/check.py 与 1920×1080 / 390×844 浏览器溢出检查通过；服务器 unit cmp、systemd-analyze verify、scripts/check.py、nginx -t 通过；匿名首页 / 芭蕾数据 / Blog 为 302 / 401 / 200
safety: closeout 检查器 RestrictAddressFamilies=AF_UNIX，不读取 Session、不访问网络，每周期最多 3 次；本次仅执行一次完整只读刷新，未执行预约、候补、取消或转课 mutation
```

2026-08-23 已部署周简报动态字字体调整：

```text
deployed source commit: c406566 Use a cuter font for ballet weekly briefs
version: 1.0.11.01
changes: 仅将周简报 Canvas 动态填写的周数、日期、次数、时长和课程名由 Long Cang 替换为项目内置 Ma Shan Zheng；底图固定标题、六项指标名、数据坐标、字号和颜色保持不变
runtime backup: /tmp/maxnow-data-font-20260823-1845；拉取前备份并在拉取后恢复服务器权威 dash/data，再重新生成 project-meta.*
visual verification: 使用生产脱敏 week 5 数据生成真实周简报；桌面与 390×844 下动态字更端正圆润且无裁切，移动端 Canvas 保持 1280×1710 内部分辨率、页面横向溢出为 0，字体文件请求成功且控制台无错误
server verification: HEAD 与 origin/main 均为 c406566；scripts/check.py 与 nginx -t 通过；styles.css?v=260、app.js?v=221 和 MaShanZheng-Weekly.woff2 路径生效；未认证首页 / 芭蕾数据为 302 / 401
automation state: rolling / week-closeout / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次为静态字体和缓存部署，未访问闻道，未启动芭蕾同步，未执行预约、候补、取消或转课
```

2026-08-23 已部署一小时课程卡完整显示修复：

```text
deployed source commit: b5b92bb Ensure one-hour ballet cards fit
version: 1.0.11.02
changes: 60 分钟及以下课程统一将报名 / 排队与完整时间缩至 5px，上下内边距收至 2px 并压紧行高；课程名、老师、状态标签和其他时长课程字号不变
runtime backup: /tmp/maxnow-data-hour-card-20260823-1900；拉取前备份并在拉取后恢复服务器权威 dash/data，再重新生成 project-meta.*
browser verification: 使用生产脱敏 70 节课表验证；其中 31 张一小时卡在 1101 / 1500 / 1501 / 1697 / 1920 / 2048 / 2200 / 2500 / 3395px 均无内容裁切，全部 70 张卡在截图对应 1697px 宽度 bad=0，页面横向溢出为 0；390px 页面横向溢出为 0
server verification: HEAD 与 origin/main 均为 b5b92bb；scripts/check.py 与 nginx -t 通过；styles.css?v=261 与 5px 紧凑次级字号生效；未认证首页 / 芭蕾数据为 302 / 401
automation state: rolling / week-closeout / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态 CSS 与缓存版本，未访问闻道，未启动芭蕾同步，未执行预约、候补、取消或转课
```

2026-08-23 已部署周简报数字常规字重修复：

```text
deployed source commit: e3201eb Use normal-weight numbers in ballet briefs
version: 1.0.11.03
changes: 周简报动态周数、日期、训练次数和时长改用 400 常规字重 UI 字体并完全取消描边；最爱课程名继续使用 Ma Shan Zheng 与原轻描边，底图、字号、坐标、颜色和统计逻辑不变
runtime backup: /tmp/maxnow-data-brief-numbers-20260823-1912；拉取前备份并在拉取后恢复服务器权威 dash/data，再重新生成 project-meta.*
browser verification: 使用生产脱敏 week 5 数据生成真实周简报，06 / 07:00 / 19 / 23:30 为正常无描边数字，软开课继续保持可爱字体；390×844 下 Canvas 内部分辨率 1280×1710、渲染约 314×419.5，页面横向溢出为 0
server verification: HEAD 与 origin/main 均为 e3201eb；scripts/check.py 与 nginx -t 通过；app.js?v=222 与 briefTemplateVersion=v3 生效
automation state: rolling / week-closeout / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态脚本和缓存版本，未访问闻道，未启动芭蕾同步，未执行预约、候补、取消或转课
```

2026-08-24 已部署一小时课程卡状态标签稳固修复：

```text
deployed source commit: e11cc8b fix(ballet): keep compact course statuses visible
version: 1.0.11.06
changes: 保留“已预约 / 已约”等状态标签；60 分钟及以下课程只将报名 / 排队与完整时间由 5px 收至 4.5px，并收紧内部行间距，课程名、老师、状态标签、卡片高度和课表时间尺度不变；样式缓存提升到 styles.css?v=262
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260824-222206-ballet-card-labels/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用服务器当前 2026-08-24 22:00 脱敏课表本地回环验证；26 张一小时卡在 3505 / 1752 / 1600 / 1501 / 1500 / 1280 / 1101px 均无内容裁切和整页横向溢出；截图对应“14/10 人 排队 5 / 17:45–18:45”完整显示，3 张一小时正式预约卡的“已预约”标签均位于卡片边界内
server verification: HEAD 与 origin/main 均为 e11cc8b；scripts/check.py 与 nginx -t 通过；部署前后 ballet.json / ballet.js 的 SHA-256、21 条训练记录和 dataAsOf=2026-08-24T22:00:01+08:00 均保持不变；未认证首页 / 芭蕾数据 / Blog 为 302 / 401 / 200
automation state: nginx、maxnow-auth、rolling / week-closeout / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态 CSS、缓存版本与发布记录，未访问闻道，未启动芭蕾同步，未执行预约、候补、取消或转课
```

2026-08-24 已部署课表卡信息顺序与周安排高度优化：

```text
deployed source commit: 92a1581 Polish ballet timetable cards
version: 1.0.11.07
changes: 完整课表、移动课表、周安排实际课程与“准备抢”计划卡统一在课程名下显示“老师 · 上课时间”，时间不再单独占底行；人数保持独立信息行，所有状态标签固定在卡片最底部；周安排分钟比例由 1.35px 收至 1px，空档由 38px 收至 24px，并同步压缩日期 / 教室表头与卡片内边距
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260824-234449-ballet-timetable-card-layout/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用服务器当前 58 节脱敏课表本地回环验证；周安排时间区约 506px，下一周 18 张计划卡全部以“老师 / 规则 · 时间”显示且“准备抢”位于最后一行；3493 / 1752 / 1500 / 1280 / 1101px 下课程卡和页面横向溢出均为 0，旧独立时间节点为 0；1101px 移动课表 58 张卡全部严格为“老师 · 上课时间”
server verification: HEAD 与 origin/main 均为 92a1581；scripts/check.py 与 nginx -t 通过；styles.css?v=263、app.js?v=224 生效；部署前后 ballet.json / ballet.js 的 SHA-256、21 条训练记录、58 节课程与 dataAsOf=2026-08-24T22:00:01+08:00 均保持不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / week-closeout / full / Fast Path timers 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态页面代码、样式和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-08 已部署 Dashboard 按页数据懒加载：

```text
deployed source commit: a63c6d86 perf: lazy load dashboard data by view
version: 1.0.11.19
changes: 启动先按 URL hash 激活目标页，再只读取当前页数据；芭蕾首开从 10 份数据请求降为 3 份，Token / 豆奶 / 生活各为 1 份，Cloud 为 4 份，Home 为 9 份；60 秒内切页复用请求，手动刷新和 5 分钟自动刷新只强制更新当前页；脚本缓存提升到 app.js?v=230
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260908-221816-lazy-dashboard-data/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 token-usage.* / project-meta.*；确认压缩备份有效后删除本次临时 Git stash
browser verification: 本地 Chrome headless 逐页验证芭蕾 / Token / 豆奶 / Cloud / 生活 / 同行记 / Home 的数据请求集合分别为 3 / 1 / 1 / 4 / 1 / 1 / 9，页面均可见且控制台无 error；切页 60 秒内不重复请求，手动刷新只重取芭蕾 3 份数据
server verification: HEAD 与 origin/main 均为 a63c6d86；scripts/check.py 与 nginx -t 通过；app.js?v=230 生效；部署前后 ballet.json / ballet.js 的 SHA-256 保持 af4d0777e696d117b3e74df99c961db1545c3201e0367b3e86cdf202c4d4e007 / 9dcc1dce3815dfc9c537d45fed82a3135bc0403417d4c063c92a4381b5801941，26 节 / 32.5 小时与 dataAsOf=2026-09-08T22:00:02+08:00 均不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path / week-closeout / Session 状态 timers 均 active
safety: 本次仅部署静态页面加载逻辑、缓存版本和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-25 已部署课程预约日期轨道居中：

```text
deployed source commit: 7bb21adc Center ballet booking dates
version: 1.0.11.10
changes: 课程预约日期大卡左侧的 M.D / 星期改为在日期轨道内水平、垂直居中；560px 以下日期移到课程上方后继续整组居中；课程小卡宽度、内容和同日分组结构保持不变；样式缓存提升到 styles.css?v=266，脚本缓存保持 app.js?v=225
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260825-1052-ballet-booking-date-center/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用服务器当前脱敏课表本地回环验证；2048px 下三组日期的内容垂直中心误差小于 0.001px、水平中心误差小于 0.34px，390px 下日期与星期组合中心和日期栏中心完全重合；两个尺寸的页面横向溢出均为 0
server verification: HEAD 与 origin/main 均为 7bb21adc；scripts/check.py 与 nginx -t 通过；styles.css?v=266、app.js?v=225 生效；部署前后 ballet.json / ballet.js 的 SHA-256 均保持 899230c54acc8253eebf6fc659c3d99caf34a8d832d997c83fcafc543c96ae4b / a7e3547efdc5d0900babb039bf9477d9645d109bc584da4e9bb08865ee03ff88，dataAsOf 保持 2026-08-25T09:00:01+08:00；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: rolling / full / Session 状态 / Fast Path timer 均 active；rolling service 为 inactive，部署未触发同步或抢课
safety: 本次仅部署静态 CSS、缓存版本与发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-25 已部署课表状态标签对齐与紧凑文字舒展优化：

```text
deployed source commit: 4e5b61b Relax compact ballet card labels
version: 1.0.11.08
changes: 完整桌面课表的可约、可排队、已满、已预约等状态标签统一按最大规格显示为 9px 字号、16px 最小高度和 5px 水平内边距；60 分钟紧凑卡人数 / 排队文字由 4px 提升至 7px，并增加卡片内间距、上下内边距和正文行高，真实时间尺度与课程卡高度保持不变；样式缓存提升到 styles.css?v=264
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260825-000121-ballet-status-size/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用服务器当前 58 节脱敏课表本地回环验证；3458 / 2048 / 1752 / 1500px 下全部状态标签均为 9px 字号、16px 高度和 5px 水平内边距，课程卡裁切与页面横向溢出均为 0；1280px 下长排队标签允许自然换行以避免裁切，1101px 切换移动列表
server verification: HEAD 与 origin/main 均为 4e5b61b；scripts/check.py 与 nginx -t 通过；styles.css?v=264、app.js?v=224 生效；部署前后 ballet.json / ballet.js 的 SHA-256、21 条训练记录、58 节课程与 dataAsOf=2026-08-24T22:00:01+08:00 均保持不变；未认证首页 / 芭蕾数据为 302 / 401
automation state: nginx、maxnow-auth、rolling / week-closeout / full timers 均 active；Fast Path timer 当前 inactive，部署未改变其状态
safety: 本次仅部署静态 CSS、缓存版本与发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-25 已部署课程预约按日期合并展示：

```text
deployed source commit: 6831bfc6 Group ballet bookings by date
version: 1.0.11.09
changes: 课程预约按日期生成外层大卡，左侧日期轨道统一显示 M.D / 星期并贯穿当天全部课程，右侧按时间顺序纵向放置每节课程小卡；最近一节只高亮对应课程小卡，课程信息、取消截止和预约 / 候补状态保持不变；资源缓存提升到 styles.css?v=265、app.js?v=225
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260825-104050-ballet-booking-date-groups/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用服务器当前 58 节脱敏课表本地回环验证；8.25 星期二只生成 1 个日期轨道并包含 2 张纵向课程小卡，日期轨道高度覆盖两课；2048 / 1500 / 1320 / 860 / 560 / 390px 下分组、课程内容和页面横向溢出均为 0，浏览器控制台无 warning / error
server verification: HEAD 与 origin/main 均为 6831bfc6；scripts/check.py 与 nginx -t 通过；styles.css?v=265、app.js?v=225 生效；部署前后 ballet.json / ballet.js 的 SHA-256、21 条训练记录、58 节课程与 dataAsOf=2026-08-25T09:00:01+08:00 均保持不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / week-closeout / full timers 均 active；Fast Path timer 当前 inactive，部署未改变其状态
safety: 本次仅部署静态页面代码、样式和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-25 已部署课程预约标签单行居中：

```text
deployed source commit: 9a755bd9 fix: keep ballet booking tags on one row
version: 1.0.11.11
changes: 课程预约小卡右侧移除 118px 标签组宽度限制，预约 / 候补、级别与“最近一节”统一保持横向单排，并在课程信息行内上下居中；样式缓存提升到 styles.css?v=267，脚本缓存保持 app.js?v=225
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260825-110453-ballet-booking-tags-row/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用与线上同一份 styles.css?v=267 和截图中的真实标签组合构造聚焦 DOM 验收；2048px 下“最近一节 / 已预约 / 软开”与“排队第 4 位 / L1”两组标签 top 偏差均为 0px、标签组无溢出且与课程信息垂直中心重合；390x844 下两组标签继续单排，标签组与整页横向溢出均为 0
server verification: HEAD 与 origin/main 均为 9a755bd9；scripts/check.py 与 nginx -t 通过；styles.css?v=267、app.js?v=225 生效且线上样式文件与部署文件完全一致；部署前后 ballet.json / ballet.js 的 SHA-256 均保持 899230c54acc8253eebf6fc659c3d99caf34a8d832d997c83fcafc543c96ae4b / a7e3547efdc5d0900babb039bf9477d9645d109bc584da4e9bb08865ee03ff88，21 节 / 26 小时、9 条后续课程与 dataAsOf=2026-08-25T09:00:01+08:00 均保持不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / week-closeout / full / Session 状态 / Fast Path timer 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态 CSS、缓存版本与发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-08-25 已部署最近课程卡面加深与标签整卡居中：

```text
deployed source commit: e7626d03 fix: center booking tags across the full card
version: 1.0.11.12
changes: 删除“最近一节”文字标签，最近课程仅用更深的粉色卡面区分；桌面端预约 / 候补与课程级别标签跨越课程信息和取消提示两行，按整张课程小卡的完整高度垂直居中并保持单排；560px 以下继续自然堆叠；资源缓存提升到 styles.css?v=268、app.js?v=226
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260825-112134-ballet-card-center；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.* / token-usage.*
browser verification: 使用与线上相同资源和真实标签组合进行聚焦 DOM 验收；2048x896 下“已预约 / 软开”和“排队第 4 位 / L1”两组标签相对整卡垂直中心误差均小于 0.001px，标签顶部偏差为 0、页面及卡片横向溢出均为 0；390x844 下两组标签继续单排且无卡片或整页横向溢出；“最近一节”文字节点数量为 0，最近卡计算背景为更深的粉色渐变
server verification: 功能提交部署后 HEAD 与 origin/main 均为 e7626d03；scripts/check.py 与 nginx -t 通过；styles.css?v=268、app.js?v=226 生效；部署前后 ballet.json / ballet.js 的 SHA-256 均保持 899230c54acc8253eebf6fc659c3d99caf34a8d832d997c83fcafc543c96ae4b / a7e3547efdc5d0900babb039bf9477d9645d109bc584da4e9bb08865ee03ff88，21 节 / 26 小时、9 条后续课程与 dataAsOf=2026-08-25T09:00:01+08:00 均保持不变
automation state: nginx、maxnow-auth、rolling / week-closeout / full / Session 状态 / Fast Path timer 均 active；rolling / full / Fast Path service 均 inactive
safety: 本次仅部署静态页面代码、样式和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-11 已部署上课历史卡片内滑动：

```text
deployed feature commit: ebfbe428 fix(ballet): make history preview scrollable
version: 1.0.11.22
changes: 训练记录右侧上课历史改为渲染当前筛选范围的全部记录，并在卡片内部纵向滑动；宽桌面继续与左侧图表同顶、同底、等高，1500px 以下限制列表最大高度，560px 以下改为单列；列表支持键盘 focus ring，完整标签浮层继续保留
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260911-230155-ballet-history-scroll/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.*，确认备份与恢复数据一致后删除本次临时 stash
browser verification: 30 条聚焦测试数据在 1280px 下 scrollHeight=978、clientHeight=374，实际滚动后 scrollTop 从 0 变为 603；1920px 下历史卡与图表 top / bottom / height 差均不超过 1px；390×844 下单列 scrollHeight=1953、clientHeight=360，页面横向溢出为 0
server verification: scripts/check.py 与 nginx -t 通过；styles.css?v=271、app.js?v=233 和全量 records 渲染已生效；部署前后 ballet.json / ballet.js SHA-256 保持 d29ba1042f38824a995cc83dad8f736c60c8188e2adf99beeca2f4cc61d0fd0b / 91d668d7622e717d0f3d2a7f3524689cd6863134edf2a5c72831c9976f8a3fe7，30 节 / 38 小时与 dataAsOf=2026-09-11T22:00:02+08:00 均不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path / week-closeout / Session 状态 timers 均 active；rolling / full / Fast Path services 均 inactive
safety: 本次仅部署静态页面代码、样式和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-11 已部署课程卡填满概览格与内置滑动标识：

```text
deployed feature commit: b8e57d59 feat(ballet): move course card controls inside
version: 1.0.11.23
changes: 多张课程票券继续按单卡宽度横向吸附；票券本体填满顶部概览格，上一张 / 下一张按钮、圆点和页码收进票券底部的轻量胶囊，卡内预留 68px 底部空间避免覆盖计划结论；样式缓存提升到 styles.css?v=272，脚本缓存提升到 app.js?v=234
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260911-233000-ballet-card-controls/dash-data.tgz；拉取前暂存服务器运行态 dash/data，拉取后完整恢复并重新生成 project-meta.*，确认备份与恢复数据一致后删除本次临时 stash，压缩备份继续保留
browser verification: 本地双卡聚焦验收中，2560px 桌面票券与所在格同顶同底，控制胶囊完全位于票券边框内且与计划结论间距 18.3px；点击下一张后页码变为 2 / 2、活动圆点与前后按钮状态同步。390×844 下控制胶囊仍在票券内，与结论间距 22.3px；两个尺寸页面横向溢出均为 0
server verification: 部署时 HEAD 与 origin/main 均为 2caa2d1e；scripts/check.py 与 nginx -t 通过；styles.css?v=272、app.js?v=234 和 has-carousel 内置控制逻辑已生效；部署前后 ballet.json / ballet.js SHA-256 保持 d29ba1042f38824a995cc83dad8f736c60c8188e2adf99beeca2f4cc61d0fd0b / 91d668d7622e717d0f3d2a7f3524689cd6863134edf2a5c72831c9976f8a3fe7，30 条训练记录与 dataAsOf=2026-09-11T22:00:02+08:00 均不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path / week-closeout / Session 状态 timers 均 active
safety: 本次仅部署静态页面代码、样式和发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-13 已手动补录当天芭蕾 L1 上课记录：

```text
course: 2026-09-13 10:00–11:30；芭蕾L1-入门；李俊；大教室；90 分钟；已上课
record origin: manual 稳定键；写入前服务器私有台账和公开历史均无目标记录，当前课表唯一匹配
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-102847-manual-attendance-20260913-l1/ballet-runtime.tgz
runtime result: 累计由 32 节 / 2430 分钟 / 40.5 小时更新为 33 节 / 2520 分钟 / 42 小时；手工记录由 2 条增加到 3 条；公开记录唯一命中 recordOrigin=manual / durationMinutes=90
permissions: attendance-ledger.json 保持 ubuntu:www-data 0600；以 ubuntu:www-data 服务身份完成 ledger、read model、目标唯一性和汇总增量复验
verification: 服务器 scripts/check.py 通过；写入后 ballet.json / ballet.js SHA-256 为 ba541897ab5c131bdd9628d70bb537fb877d2399b75a7dc494c505f75afbe49c / 7dad03a3a11169b9a1ee59dc176c48eb49994d1d4a394642be2ef4e288231a6f
safety: 未访问闻道、未读取 PHPSESSID、未启动同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-13 已部署周六 18:00 前抢课规则与五周周安排：

```text
deployed commits: 72cf49bd feat: limit Saturday fast booking before 18:00；90c7b6cc feat: expand ballet schedule to five weeks
version: 1.0.11.26
changes: Fast Path 周六只处理 18:00 前开始的标准芭蕾 L1、L1.5 与精确“软开 / 软开课”，18:00 整及之后排除，工作日 18:40（含）后门槛不变；周安排支持两周前、上周、本周、下周、两周后五周切换，并在两端禁用对应箭头；脚本缓存提升到 app.js?v=236
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-152830-saturday-cutoff-five-week；整份 dash/data、Fast Path 私有 / 公开状态、部署前 Git 状态和 ballet.json / ballet.js 哈希均已备份；运行态 dash/data 的部署 stash 为 5ece1ffa2a8e44193899a09516ff8ac4f1a9e49e
browser verification: 本地 1280px 聚焦验收逐一切换五周，日期范围与两端按钮禁用状态正确，页面及周安排卡片无横向溢出，控制台无错误
server verification: 功能部署时 HEAD 与 origin/main 均为 90c7b6cc；25 项 Fast Path 测试、scripts/check.py、git diff --check 与 nginx -t 通过；app.js?v=236、五周偏移 -2 至 2 和公开摘要“周六仅 18:00 前”均已生效；部署前后 ballet.json / ballet.js SHA-256 保持 4ecf678cb79c2b83fb8b234880434062a76abd166fe1fdd699d6c55ae6a96543 / 9eac5c05e1c63f4c2ee98e0eee188aa2e475bed7dbc2a4d282f38c39c050ea7b，33 节 / 42 小时与 dataAsOf=2026-09-13T15:00:00+08:00 均不变；未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: nginx、maxnow-auth、rolling / full / Fast Path timer 均 active；rolling / full / Fast Path service 均 inactive
safety: 仅运行无网络的 Fast Path preview 更新脱敏公开摘要；Fast Path totalRuns / totalBooked / totalWaitlisted / lastAttemptAt 保持 7 / 37 / 8 / 2026-09-13T14:21:17+08:00，未访问闻道，未启动同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-13 已部署 Fast Path 本次耗时与历史平均耗时：

```text
deployed feature commit: 4f2fe9f8 feat: track ballet booking timing average
version: 1.0.11.27
changes: 抢课助手原“上次抢课耗时”改为“抢课平均耗时”，按私有 runTimingHistory 中全部真实 execute 关键路径计算；“本次抢课”增加独立抢课耗时卡，读取 lastRun.criticalPathMilliseconds；预览、dry-run 和时间窗外失败不纳入平均值；资源缓存提升到 styles.css?v=273、app.js?v=237
runtime migration: 从既有脱敏 systemd 执行日志恢复 2026-08-02 至 2026-09-13 共 7 次关键路径耗时，写入 root-only 私有状态并原子重建公开摘要；样本平均值为 34196ms（页面 34.2s），最近一次为 75319ms（页面 75.3s）；totalRuns / totalBooked / totalWaitlisted / lastAttemptAt 保持 7 / 37 / 8 / 2026-09-13T14:21:17+08:00
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-154949-ballet-booking-average-timing；包含完整 dash/data、Fast Path 私有状态和公开状态；运行态 dash/data 在拉取前另存为可恢复 Git stash
browser verification: 本地使用生产同结构的 7 次耗时摘要验收；1280px 下左右两组均为四张同顶、同底、等高卡片，390px 下均为两列；修正 75.3 s 在窄卡中换行后，两种尺寸的卡片和整页横向溢出均为 0，控制台无错误
server verification: HEAD 与 origin/main 均为 4f2fe9f8；26 项 Fast Path 测试、scripts/check.py、git diff --check 与 nginx -t 通过；styles.css?v=273、app.js?v=237 和本次耗时节点已生效；部署前后 ballet.json / ballet.js SHA-256 保持 4ecf678cb79c2b83fb8b234880434062a76abd166fe1fdd699d6c55ae6a96543 / 9eac5c05e1c63f4c2ee98e0eee188aa2e475bed7dbc2a4d282f38c39c050ea7b；未认证首页 / 登录页 / Fast Path 状态为 302 / 200 / 401
automation state: Fast Path timer 保持 enabled / active，Fast Path service 保持 inactive；部署和迁移未启动 execute
safety: 本次只部署代码并在本地从既有脱敏日志回填耗时，没有访问闻道、读取 PHPSESSID、启动芭蕾同步或 Fast Path，也没有执行预约、候补、取消或转课
```

2026-09-13 已部署活动预约统一分页读取：

```text
deployed commit: 78234080 fix: paginate active ballet bookings
version: 1.0.11.28
changes: 同步、实时查询与 Fast Path 复核共用活动预约读取器；校验预约页声明的 newbookrecord/{storeId}/{offset}、总数和 customerid，按已加载条数读取全部分页，跨页合并去重后再加载活动详情；分页 POST 只读取列表
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-161450-active-booking-pagination；包含整份 dash/data、芭蕾私有账本以及 Fast Path 私有 / 公开状态；运行态 dash/data 在拉取前另存为可恢复 Git stash
deployment transport: 服务器 GitHub SSH 443 当前没有可用公钥，本次使用本地验证过的完整 Git bundle 将服务器从 aac49c2f 快进到目标提交；恢复运行时数据后重新生成 project-meta.* 并合并 token-usage.*
live verification: 闻道预约索引共 42 条；新版实时 bookings 查询发出 16 次只读请求后得到 11 条活动记录（10 条 booked、1 条 waitlist），其中 2026-09-15 18:45–19:45 李俊软开课为候补第 7 位
sync verification: rolling 只读同步于 16:18:48 启动、16:19:52 成功结束，upcoming 发布为同样的 11 条，dataAsOf 更新为 2026-09-13T16:18:48+08:00；历史仍为 33 节 / 42 小时
checks: 本地与服务器各 69 项相关测试、scripts/check.py、git diff --check 和 nginx -t 通过；三个相关 service 回到 inactive
safety: 部署、实时复核与同步没有提交预约、候补、取消或转课；除官方固定列表分页 POST 外均为 GET
```

2026-09-13 已部署两周后周安排的准备抢兜底：

```text
deployed commit: b9ac5ffc fix: show future ballet booking plans
version: 1.0.11.29
changes: 移除准备抢仅限固定下周偏移的判断；五周窗口内任一未来周只要存在日期属于该周的公开 Fast Path 目标、没有真实课程且尚无同周执行结果，就展示准备抢卡；真实预约、候补或完成事实继续整周优先，不和计划混排
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-163202-future-plan-fallback；包含整份 dash/data、部署前 app.js、index.html 和 VERSION；运行态 dash/data 在拉取前另存为可恢复 Git stash
browser verification: 本地浏览器使用与生产同结构的 18 个 2026-09-21 至 2026-09-26 公开目标验收；切到“两周后 09/21–09/27”后渲染 18 张准备抢卡及优先 01–18，周日保留单个暂无安排；658px 窄视口整页 scrollWidth=clientWidth=658，周安排仅在卡内横向浏览
server verification: 服务器从 4ae76ef1 快进到目标提交，VERSION=1.0.11.29、app.js?v=238 与新的未来周判断生效；scripts/check.py、git diff --check 和 nginx -t 通过；部署前后 ballet.json SHA-256 均为 9ab25331f3fcccabd9ed0773cc339ca68ef7e61ec301f3579c571e2f6384e600，33 节 / 42 小时、11 条活动预约和 18 个公开目标保持不变
automation state: rolling / full / Fast Path service 部署前均为 inactive；本次没有安装或修改 unit
safety: 仅部署静态页面逻辑，没有访问闻道、启动同步或 Fast Path，也没有执行预约、候补、取消或转课
```

2026-09-13 已部署抢课双栏与八张指标卡等尺寸布局：

```text
deployed commit: 9646361b fix: equalize ballet booking cards
version: 1.0.11.30
changes: “抢课助手 / 本次抢课”由约 56% / 44% 改为严格各半；两组各四张指标卡共用相同四等分列、96px 最小行高、三行网格和 10px 内边距；移除仅作用于左组及本次抢课标题的旧窄屏覆盖，使桌面和手机的大卡、小卡都保持同尺寸；样式缓存提升到 styles.css?v=274
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-164844-ballet-booking-equal-width；包含完整 dash/data、部署前 styles.css、index.html、VERSION、Git 状态和 ballet.json / ballet.js 哈希；运行态 dash/data 在快进前另存为可恢复 Git stash
browser verification: 1600px 宽桌面下两张大卡 top / bottom / height 差均为 0，宽度与八张小卡仅有不超过 0.007px 的浏览器子像素舍入，高度差为 0；520px 与 390px 下大小卡宽高差均为 0，标题和整页横向溢出均为 0
server verification: 服务器通过校验过的完整 Git bundle 从 7f0e7497 快进到 9646361b，HEAD 与 origin/main 一致；scripts/check.py、git diff --check 和 nginx -t 通过，VERSION=1.0.11.30、styles.css?v=274 生效；部署前后 ballet.json / ballet.js SHA-256 保持 9ab25331f3fcccabd9ed0773cc339ca68ef7e61ec301f3579c571e2f6384e600 / 876978ed1430e9e7c0726dd2d3ed5d1b58a691d9136f796b8283ff7b4766780e，未认证首页 / 登录页 / 芭蕾数据 / Blog 为 302 / 200 / 401 / 200
automation state: rolling / full / Fast Path service 均保持 inactive；rolling / full / Fast Path / week-closeout timer 均保持 active
safety: 本次仅部署静态 CSS、缓存版本与发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-13 已部署周安排规则时间边界显示修复：

```text
deployed commit: 7780a7c8 fix: show ballet booking time boundaries
version: 1.0.11.31
changes: 周安排“准备抢”卡保留规则时段的完整文案，工作日显示“18:40 后”、周六显示“18:00 前”；兼容旧的最后成功缓存，把历史周六“全天”按现行规则显示为“18:00 前”；自动抢课目标和执行逻辑没有变化；脚本缓存提升到 app.js?v=239
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260913-1838-ballet-plan-rule-time-label；包含完整 dash/data、部署前 Git 状态和 ballet.json / ballet.js 哈希；运行态 dash/data 在快进前另存为可恢复 Git stash
browser verification: 仅使用 Codex 内置浏览器验收本地同版本页面；切到“两周后 09/21–09/27”后，工作日 15 张准备抢卡均显示“18:40 后”，周六 3 张均显示“18:00 前”，页面中没有“全天”，控制台无 warning / error
server verification: 服务器通过校验过的完整 Git bundle 从 f7bfe744 快进到 7780a7c8，HEAD 与 origin/main 一致；scripts/check.py、git diff --check 和 nginx -t 通过，VERSION=1.0.11.31、app.js?v=239 生效；部署前后 ballet.json / ballet.js SHA-256 保持 fc487e0bb832991ced87e01eb047887d482e378cc49c46f60a0a8d88add164b7 / ff6d9abbfa1c37d54d0d0757208a464c1a429a6e4a0d6c6e60b4888b8774f296；受保护的公开 Fast Path 文件中 3 个周六目标均为“18:00 前”；未认证首页 / 登录页 / Fast Path 数据 / Blog 为 302 / 200 / 401 / 200
automation state: rolling / full / Fast Path timer 均保持 active，相关 service 均保持 inactive；week-closeout timer 也保持 active
safety: 本次仅部署静态页面逻辑、缓存版本与发布记录，未访问闻道，未启动芭蕾同步或 Fast Path，未执行预约、候补、取消或转课
```

2026-09-14 已部署周六按课程结束时间筛选的 Fast Path 修正：

```text
deployed commits: e2cfb08b fix: apply Saturday booking cutoff to end time；c1d96e93 chore: refresh project metadata
version: 1.0.11.32
changes: Fast Path 周六改为按课程 endTime 筛选，只有结束时间严格早于 18:00 的标准芭蕾 L1、L1.5 与精确“软开 / 软开课”才进入目标；18:00 整结束及更晚结束均排除，缺失或非法结束时间按安全失败排除；工作日仍按 startTime 18:40（含）后筛选；公开摘要与周安排统一显示“18:00 前结束”；配置 schema 提升到 9，脚本缓存提升到 app.js?v=240
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260914-212654-saturday-end-time-cutoff；包含完整 dash/data、Fast Path 私有 / 公开状态、部署前 Git 状态和 ballet.json / ballet.js 哈希
browser verification: 仅使用 Codex 内置浏览器验收；1600×900 下周六准备抢卡以“18:00 前结束”开头并保持可见，390×844 下页面横向溢出为 0、周安排只在卡片内部横向浏览，控制台无 warning / error
server verification: 功能部署时 HEAD 与 origin/main 均为 c1d96e93；28 项 Fast Path 测试、scripts/check.py、git diff --check 与 nginx -t 通过；受保护公开 Fast Path 状态的摘要为“周六仅 18:00 前结束”，全部周六目标标签均为“18:00 前结束”；部署前后 ballet.json / ballet.js SHA-256 保持 d31ade7c6928a3f48d56a7448dc05a35aa26f648c64aebcb2107d75f23df9043 / 4d63bfa7e8b52861dba52e8e6579a372dacc98d59b496a33130574e80062f8be
automation state: Fast Path timer 保持 active，Fast Path service 保持 inactive；rolling / full service 也保持 inactive
safety: 仅运行无网络的 Fast Path preview 更新脱敏公开摘要；Fast Path totalRuns / totalBooked / totalWaitlisted / lastAttemptAt 保持 7 / 37 / 8 / 2026-09-13T14:21:17+08:00，未访问闻道，未启动实际 Fast Path，未执行预约、候补、取消或转课
```

2026-09-14 已核对圈选课程的取消状态并刷新页面：

```text
requested scope: 2026-09-19 周六下午三节与 2026-09-20 周日晚间两节；圈外 2026-09-19 10:00–11:30 芭蕾 L1 保留
live verification: 21:37 实时活动预约查询成功，返回 9 条；圈选的五节均已不在活动预约 / 候补列表，只有圈外周六 10:00–11:30 徐老师小教室芭蕾 L1 仍为已预约
mutation result: 因五个目标在 mutation 前均不存在，没有调用取消 runner，也没有提交 do_cancel
dashboard refresh: 启动一次既有 rolling 只读同步并成功结束；dataAsOf=2026-09-14T21:37:48+08:00，upcoming=9，周末只保留圈外周六上午课；同步后 scripts/check.py 通过，service 回到 inactive / success / exit 0
safety: 实时查询和 rolling 同步仅使用既有活动预约 GET 与固定列表分页读取；未执行预约、候补、取消或转课 mutation
```


2026-09-20 已部署按天优先的抢课规则：

```text
version: 1.0.11.33
feature commit: 774bb266
changes: 周六 → 周二 → 周五 → 周一 → 周三 → 周四；每天 L1 → L1.5 → 软开；首轮仅提前处理周六 L1，其他目标等待 2 / 6 / 10 秒发现窗口结束后按稳定快照排序；schema v10，app.js?v=241
transport: 服务器 GitHub SSH 443 认证返回 Permission denied (publickey)，改用本机已推送 main 的增量 Git bundle；传输前后 SHA-256 一致，bundle verify 后快进，未更改 GitHub transport 或主机信任
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260920-day-priority；包含完整 dash/data、私有 / 公开 Fast Path 状态、部署前 Git 状态与哈希；运行态修改另存为 day-priority-runtime-backup stash
verification: 29 项 Fast Path 测试、scripts/check.py、git diff --check、nginx -t 通过；内置浏览器确认 18 个准备抢编号，桌面七天同顶同底等高，桌面 / 窄屏无页面横向溢出、无控制台错误
state preservation: ballet.json / ballet.js 与私有 Fast Path state.json 的 SHA-256 在部署前后完全一致；totalRuns / totalBooked / totalWaitlisted / lastAttemptAt 仍为 8 / 49 / 10 / 2026-09-20T14:20:53+08:00
server verification: 功能部署时 HEAD 与 origin/main 均为 774bb266；公开状态已按新顺序发布，下次执行为 2026-09-27 14:20；未认证首页 / 登录页 / ballet.json / Fast Path 状态分别为 302 / 200 / 401 / 401
safety: 本次只运行无网络 preview 发布计划，未访问闻道、读取凭据、手动启动同步或抢课，也未执行预约、候补、取消或转课；Fast Path timer active，service inactive
```

2026-09-20 已移除芭蕾周简报并完成上线：

```text
version: 1.0.11.34
feature commit: ab170f7b
changes: 删除周简报标签、绘图与导出逻辑、专用字体 / 模板、weeklyBrief 生成字段和 week-closeout 程序；保留 week 封面预览、复制与 PNG 下载；app.js?v=242、styles.css?v=275
transport: 使用已推送 main 的增量 Git bundle，传输前后 SHA-256 一致，bundle verify 后从 ccbf1953 快进至 ab170f7b；未更改 GitHub SSH 443 配置
runtime backup: /home/ubuntu/maxnow-deploy-backups/20260920-remove-week-brief；完整 dash/data、退休 unit 与私有 closeout 状态已备份，运行态修改另存为 remove-week-brief-runtime-backup stash
automation: 已 disable --now 专用 maxnow-ballet-week-closeout.timer，删除其 timer / service 安装文件并 daemon-reload；两者 LoadState=not-found；rolling / full / Fast Path timers 均 active，相关 services 均 inactive
state preservation: 仅离线移除公开 ballet.json 的 weeklyBrief 并重建 wrapper，其余全部字段与备份一致，dataAsOf 保持 2026-09-20T18:00:00+08:00；attendance-ledger.json 与 Fast Path 私有 state.json 哈希均不变
browser verification: 内置浏览器本地同版本验收 1280×900 / 390×844；周记录只显示单张封面，没有周简报标签；PNG 下载成功，桌面按钮同顶同高、手机布局无页面横向溢出，控制台无 warning / error
verification: 33 项芭蕾同步测试、29 项 Fast Path 测试、scripts/check.py、git diff --check、JavaScript 语法检查和 nginx -t 通过；功能部署后服务器 HEAD=origin/main=ab170f7b；未认证首页 / 登录页 / ballet.json 为 302 / 200 / 401
safety: 未访问闻道、读取凭据、启动同步或抢课，也未执行预约、候补、取消或转课
```

## 2026-09-26 手动课程记录

根据 Owner 截图，唯一匹配并离线录入 `2026-09-26 17:30–19:00` 王嘉豪「芭蕾L1-入门」（大教室 / 90 分钟）。写入前私有台账与公开历史均无目标；使用既有 `normalize_manual_attendance()` 生成稳定 manual 键。

- 备份：`/home/ubuntu/maxnow-deploy-backups/20260926-180129-manual-attendance-20260926-l1/ballet-runtime.tgz`。
- 结果：累计 41 → 42 节、3180 → 3270 分钟、53 → 54.5 小时；目标在台账与公开历史均唯一，`recordOrigin=manual`。
- 写入身份与权限：`ubuntu:www-data` / `0600`，服务用户完成 schema、唯一性、统计增量与 JSON/JS 一致性复验；借用既有 `/run/maxnow-ballet/sync.lock` 防并发写入。
- 公开数据仅调整 records / summary / aggregates / week；保留自动定时任务已更新的 `dataAsOf=2026-09-26T18:00:01+08:00` 和其余字段。
- 本次未读取凭据、访问闻道、启动同步或 Fast Path，也未执行预约、候补、取消或转课。

## 2026-09-27 周二优先抢课

- 功能提交 `80986cee`，版本 `1.0.11.36`，配置 schema v11，页面 `app.js?v=243`；日期顺序为周二 → 周六 → 周五 → 周一 → 周三 → 周四，每天 L1 → L1.5 → 软开。
- 服务器 GitHub SSH 443 认证不可用，使用 SHA-256 校验一致的增量 Git bundle 快进部署；备份位于 `/home/ubuntu/maxnow-deploy-backups/20260927-tuesday-priority`，包含完整 `dash/data`、私有 / 公开 Fast Path 状态和 Git 状态。
- 29 项 Fast Path 回归测试、全仓检查、`git diff --check` 与 `nginx -t` 通过；内置浏览器确认 10/05–10/11 周二编号 01–03、周六 04–06，其余不变。未认证首页 / Fast Path 数据为 302 / 401。
- 仅用无网络 preview 从私有状态副本刷新公开计划；课程 JSON / JS 和原始 Fast Path 私有状态哈希保持一致，累计运行 / 预约 / 候补仍为 9 / 61 / 12，最后执行仍为 2026-09-27 14:20:28。timer active、service inactive，下次执行 2026-10-04 14:20。
- 本次优先级部署未访问闻道、触发同步或真实抢课，没有新增预约、候补、取消或转课；此前单独授权的课程取消不属于本次部署。

## 2026-10-11 课程卡状态标签对齐

- 版本 `1.0.11.60`，样式缓存 `styles.css?v=290`；切卡选项状态胶囊统一主卡的字重、细边框与高度。
- 按静态部署流程使用校验过的增量 Git bundle；备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-card-picker-badges`，恢复原运行态数据并校验芭蕾 JSON / JS 成对哈希。
- 验收包括桌面 / 手机切卡交互和溢出检查、全仓检查、nginx 配置及认证边界检查。

## 2026-10-11 训练记录视觉优化

- 版本 `1.0.11.61`，缓存 `app.js?v=260` / `styles.css?v=291`；摘要统一深色数字与浅蓝灰底，三栏榜单增加动态序号、首位强调和分段排序。
- 本地 1800 / 1280 / 860 / 390px 浏览器验证无横向溢出，桌面标题同顶同高；次数 / 时间独立排序、序号、主指标强调和范围切换保留通过。手机摘要按两列、组内次数 / 时间纵向排列。
- 静态部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-training-record-polish`；使用校验 Git bundle，成对保存并恢复运行态芭蕾数据，执行一致性、nginx 和认证边界检查。无登录后的线上视觉验收。

## 2026-10-11 训练摘要白底收敛

- 版本 `1.0.11.62`，样式缓存 `styles.css?v=292`；三组白底摘要与分类列对齐，累计下方保留手动补录子集说明，手机累计独占一行、月均 / 周均两列。
- 本地 1800 / 1280 / 860 / 390px 布局与独立排序、范围切换验收通过；桌面三组同顶同底同高，标签与分类标题左边缘对齐，无页面横向溢出。
- 静态部署备份目录 `/home/ubuntu/maxnow-deploy-backups/20261011-training-summary-balance`；使用校验 Git bundle，成对保存并恢复芭蕾运行态，执行一致性、nginx 和认证边界检查。无登录后的线上视觉验收。

## 2026-10-11 多卡顺延与单次自动激活

- 版本 `1.0.11.64`，页面 `app.js?v=261`。普通约课与 Fast Path 共享 `ballet_card_policy.py`；使用中卡按真实到期日由近到远选择，规则明确不通过时顺延；无可用卡才激活源剩余次数最少的适用未激活卡。
- 已从官方会员卡详情页只读确认激活协议：`.notopencard[cardid]` 绑定目标；`getopencardinfo` POST 只读返回预计到期日或 `NOSELLCARD`；`opencard/{storeId}/{cardId}` 空表单 POST 是激活 mutation，提交后独立查卡并核验状态与日期。只有这两个显式固定路径加入约课读取 / 写入 allowlist；同步器和实时只读查询 allowlist 不变。
- 新私有状态目录 `/var/lib/maxnow-ballet-card-policy`，属主 `ubuntu:maxnow-ballet-cards`、模式 `2770`（setgid 保持新文件所属专用组）；预创建 `activation.lock` 为 `ubuntu:maxnow-ballet-cards 0660`，journal 为 `0660`。Fast Path 安装 unit 增加该目录 `ReadWritePaths`；普通 runner 改为 `User=ubuntu / Group=maxnow-ballet-cards` 并只为该目录增加写权限。Fast Path 通过 `SupplementaryGroups=maxnow-ballet-cards` 访问该目录，nginx / www-data 不加入该组；不增加 timer、cron 或调度时间。
- 激活前先写 `activation.json` 并 fsync，状态为 attempted；单次 POST 后独立查询确认才改为 verified。未知尝试不得删除或清空；需要独立确认原目标卡已激活后才能标记 verified，不能用删除 journal 绕过幂等保护。源卡标识只留在私有 journal，不输出到 stdout / 公开状态。
- 部署备份 `/home/ubuntu/maxnow-deploy-backups/20261011-card-policy` 成对保护芭蕾公开数据，并保存 Fast Path 私有 / 公开状态、安装 unit 与运行态修改清单。使用校验 Git bundle 快进，恢复原本修改的运行态路径，刷新 project-meta / project-status 并合并 Token 汇总；禁止以旧备份覆盖未修改的数据文件。
- 13 项策略测试与原有 36 项约课 / Fast Path 测试通过；真实源只读预检确认旧卡规则拦截后可顺延新卡。只运行 preview 发布新规则摘要，不启动 execute 或 Fast Path，不激活 / 预约 / 候补 / 取消 / 转课。

### 2026-10-11 芭蕾业务刷新仅保留周日 14:30

Owner 将无人值守业务刷新收敛为仅周日 14:30。安装仓库 maxnow-ballet-sync.timer（唯一 OnCalendar）及无 OnSuccess / OnFailure 的 maxnow-ballet-booking-fast.service；停止并禁用 maxnow-ballet-full-sync.timer。页面进入和手动刷新继续通过 broker 调用 full service。Session 探针 / 日志转存 / 状态发布不属于业务数据刷新，本次保持原调度。

部署先停止 rolling timer，备份 dash/data 与旧 unit，安装 unit 后 daemon-reload；在重新启动 Persistent timer 前 touch /var/lib/systemd/timers/stamp-maxnow-ballet-sync.timer，避免补跑已过去的周日 14:30。验收 rolling timer 只有一条日程，下次为 2026-10-18 14:30；full timer disabled / inactive；Fast Path 的 OnSuccess / OnFailure 为空，抢课 timer 下次仍为 2026-10-18 14:19:35。不得为验收启动 sync 或 booking service。部署保留当前 50 次 / 65 小时、本周 6 次 / 8 小时的 runtime ballet 配对文件及私有账本。

### 2026-10-11 芭蕾进入刷新仅限本次打开首次

前端每次打开 / 重新加载 MaxNow 后，仅首次进入芭蕾页调用整体刷新；在当前页面内存记录已触发标记，切到豆奶再回来不重复触发，失败后切页也不重试。手动刷新仍可用，重新加载页面重置标记。仅发布前端与文档，不重启服务，不改周日 14:30 定时，不触发闻道请求；部署保护 runtime ballet 配对文件。版本 1.0.11.70，app.js?v=266。

### 2026-10-11 芭蕾刷新只读并行与计时

同步器按阶段执行：历史分页 → 最多 3 路历史详情 → 预约分页及最多 3 路预约详情 → 课程卡 → 最多 3 路每日课表 → 本地校验发布。分页仍按顺序，共享缓存保持完整绑定；课表结果按日期顺序合并，不在工作线程修改课表缓存。真实预约类 mutation 不受影响，仍严格串行。网络计数和 Session 内存轮换加锁，检测身份失效后阻止尚未开始及重试请求（已经发送的最多 3 路读取可结束），保留既有凭据版本阻断与最后成功数据。安全结果日志只追加各阶段秒数、总秒数和请求次数，不记录 URL、源 ID、响应或凭据。通过既有 full service 做真实基准，读取范围不缩减。

2026-10-11 并行完整同步第一次实测：39 请求、28.716 秒；最大阶段为预约 12.183 秒。broker 需保留观察到任务已启动的事实，不能因 systemd 终态 GC 将 ExecMainStartTimestampMonotonic 归零而恢复未启动状态。发布 broker 修复后重启 maxnow-ballet-refresh.service（不触发同步），再通过固定入口验收一次真实完整刷新。

### 2026-10-11 芭蕾刷新 HTTPS 复用与阶段重叠

仅固定闻道 HTTPS 站点的只读同步使用最多 3 条连接的池；各阶段共用全局容量，分页继续顺序。完整消费响应且服务端允许 keep-alive 才复用，服务端关闭、读取失败或超大响应就关闭该连接，既有有限读取重试处理重连，不跟随重定向。课表在同步开始时后台读取，完成预约校验后按完整语义键合并本人预约 / 候补；最终等待全部读取结束并整体校验后发布，失败保留最后成功数据。身份失效阻止尚未取得连接的请求与后续重试。日志 timetable_wall 与前台阶段重叠，不能直接相加；timetable_join 只计最终等待。broker 和前端均每 1 秒检查任务结束。

2026-10-11 16:26:24–16:26:34 通过固定刷新入口成功实测：39 请求、3 条新连接 / 36 次复用；同步脚本 8.936 秒，broker 10 秒。历史索引 3.224 秒、详情与合并 1.827 秒、预约 3.557 秒、课程卡 0.263 秒、发布 0.065 秒；后台课表 5.121 秒与前台阶段重叠，最终 join 0 秒。无 Session 轮换、无业务记录改变；不是减少读取范围换取速度。

### 2026-10-11 芭蕾刷新增量与短缓存

版本 1.0.11.75 的同步将历史与活动预约从串行改为重叠读取，课表仍后台执行，所有网络请求共用三连接池。预约使用独立详情缓存，最终等待全部结果并校验后才发布；不改变隔离服务、共享锁、只读范围或五分钟缓存截止时间。安全日志 bookings_wall 为后台耗时，bookings_join 为历史结束后的等待，不能把重叠阶段直接相加。对比测速使用既有 maxnow-ballet-full-sync.service，不在隔离服务之外访问闻道。

2026-10-11 缓存命中对比：旧版 7.892 秒，新版 6.223 / 7.585 秒，均 21 请求、3 条新连接 / 18 次复用。平均缩短约 0.99 秒 / 12.5%，单轮收益 0.307～1.669 秒；小样本含源站波动，不保证固定速度。新版本后一轮经固定页面刷新入口，broker durationSeconds=8、轮询观察约 9.06 秒（含发现完成等待）。两轮无业务记录变化，sourceRecords / mergedRecords 46 / 51，课表缓存原始时间不推进。

页面进入 / 手动刷新固定 full-sync.service 名称保持不变，执行 --mode smart：历史列表及分页仍实时完整读取，已存在且索引事实未变的详情复用私有账本；新增、日期 / 课程 / 状态 / 索引指纹变化仍重读详情。老账本没有索引指纹时，最近一次 full 仍在七天内且记录日期 / 课程 / 出勤状态一致才可复用。隐藏于详情的老师或时间更正可能延迟至全量校验。lastFullSyncAt 缺失、异常或超过七天时，本次 smart 自动升级 full。

周日 14:30 唯一业务 timer 继续调用 sync.service，但改为 --mode full、300 秒超时：完整历史校验并强制实时课表，不新增其他 timer。普通 smart 课表只在原始采集时间五分钟内且日期范围一致时复用，复用不推进课表 dataAsOf；每次先从私有 rawDays 恢复源状态，再合并实时预约 / 候补，取消导致源本人状态过时就重读课表。rawDays 与索引指纹仅存私有快照 / 账本，公开 read model 不包含。预约、候补、课程卡始终实时读取；共享锁、身份阻断、三连接复用及失败保留缓存不变。

2026-10-11 增量部署验收：固定入口首次 smart 为 29 请求、6.989 秒 / broker 8 秒，随后通过既有隔离 full-sync.service 测试命中五分钟课表缓存，为 21 请求、7.554 秒；后轮预约响应更慢，少请求不保证每轮耗时更短。两轮 historyDetailsRead=0，均 success，无业务记录改变。公开上课统计维持 50 次 / 65 小时，原始课表和索引指纹未公开；第二轮总体 dataAsOf=16:35:02，课表 dataAsOf=16:34:53，证明复用不延长缓存。


## 2026-11-02 周二 L2 预约取消

- Owner 截图指定 2026-11-03 18:45–20:15 王嘉豪小教室「芭蕾L2-零基础」；使用既有受保护 Session 的 runner 实时唯一匹配，dry-run ready / mutationAttempts=0，execute cancelled / mutationAttempts=1。
- 独立无日期范围 bookings 查询确认目标消失，仅余 11/04 20:00–21:30 张瀚泽大教室 L1.5。既有 maxnow-ballet-full-sync.service 成功结束（success / exit 0 / inactive），公开 dataAsOf=2026-11-02T23:13:14+08:00，目标不在 upcoming.records，JSON / JS 配对一致。
- 本次只取消该节预约并刷新公开快照，不改变长期规则或调度，不执行其他业务 mutation；无凭据及源标识记录。
