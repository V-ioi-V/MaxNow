window.MAXNOW_PROJECT_META_DATA = {
  "schemaVersion": 1,
  "updatedAt": "2026-11-30 23:05",
  "version": "1.0.12.16",
  "versionLabel": "v1.0.12.16",
  "branch": "bugfix/ballet-membership-card-validation",
  "commit": "c24e6f45",
  "dirty": true,
  "dirtyLevel": "code",
  "deployNote": "bugfix/ballet-membership-card-validation · commit c24e6f45 · 有未提交代码改动",
  "recentUpdates": [
    {
      "date": "2026-11-30",
      "title": "修复已失效课程卡阻塞芭蕾刷新",
      "summary": "芭蕾同步逐张校验会员卡。闻道仅返回剩余次数的已失效卡可以正常发布，使用中卡继续校验完整课次和期限数据。版本 `1.0.12.16`。"
    },
    {
      "date": "2026-11-24",
      "title": "改善芭蕾快照读取",
      "summary": "芭蕾数据读取最多等待 45 秒，同步成功后读取失败会重新下载一次。后续读到新数据时清除旧的读取失败提示。版本 `1.0.12.15`。"
    },
    {
      "date": "2026-11-23",
      "title": "调整芭蕾课表头像分组标题",
      "summary": "报名头像分组标题改为「已预约」和「排队中」。版本 `1.0.12.14`。"
    },
    {
      "date": "2026-11-23",
      "title": "修复浏览器继续加载旧版页面",
      "summary": "MaxNow 页面 HTML 每次导航都向服务器验证，确保部署后能加载新版资源。版本 `1.0.12.13`。"
    },
    {
      "date": "2026-11-23",
      "title": "课表头像区分报名和排队",
      "summary": "本周课程表和周安排的悬停提示按课程容量分开展示「已报名」和「排队」头像，组内沿用报名顺序。版本 `1.0.12.12`。"
    }
  ]
};
