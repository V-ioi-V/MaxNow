window.MAXNOW_PROJECT_META_DATA = {
  "schemaVersion": 1,
  "updatedAt": "2026-12-19 22:25",
  "version": "1.0.12.50",
  "versionLabel": "v1.0.12.50",
  "branch": "bugfix/achievement-text-fit",
  "commit": "d94ba50a",
  "dirty": true,
  "dirtyLevel": "code",
  "deployNote": "bugfix/achievement-text-fit · commit d94ba50a · 有未提交代码改动",
  "recentUpdates": [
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
    },
    {
      "date": "2026-12-17",
      "title": "更新芭蕾成就的 22 张插画",
      "summary": "11 组成就的节数卡和课时卡各有独立的像素画。两张卡用同一主题下的不同动作或物件，未点亮时也能通过轮廓区分。横叉、竖叉保留原图。"
    },
    {
      "date": "2026-12-17",
      "title": "去掉芭蕾成就卡的剩余提示",
      "summary": "节数和课时成就卡保留当前进度、下一档目标和进度条，去掉「还差」一行及其占位。"
    }
  ]
};
