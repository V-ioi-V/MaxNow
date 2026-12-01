window.MAXNOW_PROJECT_META_DATA = {
  "schemaVersion": 1,
  "updatedAt": "2026-12-01 22:31",
  "version": "1.0.12.19",
  "versionLabel": "v1.0.12.19",
  "branch": "bugfix/ballet-achievement-order",
  "commit": "e5beb881",
  "dirty": false,
  "dirtyLevel": "clean",
  "deployNote": "bugfix/ballet-achievement-order · commit e5beb881 · 干净",
  "recentUpdates": [
    {
      "date": "2026-12-01",
      "title": "芭蕾成就优先显示高档",
      "summary": "摘要开头显示横叉、竖叉，课次卡从高档排到低档。两张专项恢复为待达成，需要重新手动确认。版本 `1.0.12.19`。"
    },
    {
      "date": "2026-12-01",
      "title": "新增芭蕾成就",
      "summary": "在概览与课程计划之间新增成就卡。各课型和芭蕾级别独立累计 10、20、50、100、200 节，达标后从雾银逐档进阶到深紫鎏金，软开 100 节的奖励为一件 lululemon。"
    },
    {
      "date": "2026-12-01",
      "title": "调整芭蕾课程计划布局",
      "summary": "移除独立课程预约列表，左栏纵向显示抢课助手和本次约课，两组指标各为 2×2。周安排移至右侧并加宽，有手动待上课时在下方独立显示。版本 `1.0.12.17`。"
    },
    {
      "date": "2026-11-30",
      "title": "修复已失效课程卡阻塞芭蕾刷新",
      "summary": "芭蕾同步逐张校验会员卡。闻道仅返回剩余次数的已失效卡可以正常发布，使用中卡继续校验完整课次和期限数据。版本 `1.0.12.16`。"
    },
    {
      "date": "2026-11-24",
      "title": "改善芭蕾快照读取",
      "summary": "芭蕾数据读取最多等待 45 秒，同步成功后读取失败会重新下载一次。后续读到新数据时清除旧的读取失败提示。版本 `1.0.12.15`。"
    }
  ]
};
