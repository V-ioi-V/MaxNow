window.MAXNOW_PROJECT_META_DATA = {
  "schemaVersion": 1,
  "updatedAt": "2026-12-19 23:17",
  "version": "1.0.12.52",
  "versionLabel": "v1.0.12.52",
  "branch": "feature/cloud-schoolpal-traffic",
  "commit": "e8144abe",
  "dirty": true,
  "dirtyLevel": "code",
  "deployNote": "feature/cloud-schoolpal-traffic · commit e8144abe · 有未提交代码改动",
  "recentUpdates": [
    {
      "date": "2026-12-19",
      "title": "云服务增加校宝观察卡和服务器流量",
      "summary": "云服务每分钟更新校宝观察状态。检查失败或中断时，导航出现提醒，点击“系统与托管”右上角的提示可定位到失败原因和最后成功时间。"
    },
    {
      "date": "2026-12-19",
      "title": "校宝会话通过服务器独立读取验证",
      "summary": "桌面微信退出后，MaxNow 服务器使用已授权的学员会话成功读取怡睿韵身份及真实课表，验证同步不必依赖微信常开。"
    },
    {
      "date": "2026-12-19",
      "title": "修复芭蕾成就卡升级提示越界",
      "summary": "根据实际文字宽度等比缩放单行提示，字体加载或展开卡片后重新测量，避免长课时数字挤到相邻卡片。"
    },
    {
      "date": "2026-12-17",
      "title": "收紧芭蕾顶部概览，突出成就名称和档位",
      "summary": "训练概览三排按各自内容定高，长课名完整换行。按 1728 像素宽度和同一份训练记录测量，顶部三列高度从 663 像素降至 445 像素。"
    },
    {
      "date": "2026-12-17",
      "title": "芭蕾成就显示距离下一级还差多少",
      "summary": "节数和课时卡用「还差 28 节达到下一个级别」这样的提示替换进度分数。整句居中显示在一行，空间不足时自动缩小字号。已达档位和进度条保持不变。"
    }
  ]
};
