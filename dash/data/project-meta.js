window.MAXNOW_PROJECT_META_DATA = {
  "schemaVersion": 1,
  "updatedAt": "2026-12-20 10:49",
  "version": "1.0.12.55",
  "versionLabel": "v1.0.12.55",
  "branch": "feature/dance-overview",
  "commit": "9a9e8dc3",
  "dirty": true,
  "dirtyLevel": "code",
  "deployNote": "feature/dance-overview · commit 9a9e8dc3 · 有未提交代码改动",
  "recentUpdates": [
    {
      "date": "2026-12-20",
      "title": "舞蹈页默认打开总览",
      "summary": "合并李俊芭蕾与怡睿韵的周安排，按机构标色，提示跨机构时间冲突。每次进入先看总览，切换机构后各看各的课程和进度。"
    },
    {
      "date": "2026-12-20",
      "title": "校宝会话改为每小时检查",
      "summary": "取消 100 天上限，保留之前的观察时长和成功次数。每次成功后一小时再检查，失败即停。云服务页仍每分钟更新状态，闻道检查间隔不变。"
    },
    {
      "date": "2026-12-19",
      "title": "云服务保留校宝观察，撤下流量统计",
      "summary": "未能核实腾讯云套餐额度与计费周期用量，已按要求移除流量展示和网卡采集。校宝异常提示及系统快照继续更新。"
    },
    {
      "date": "2026-12-19",
      "title": "云服务增加校宝观察卡和服务器流量",
      "summary": "云服务每分钟更新校宝观察状态。检查失败或中断时，导航出现提醒，点击“系统与托管”右上角的提示可定位到失败原因和最后成功时间。"
    },
    {
      "date": "2026-12-19",
      "title": "校宝会话通过服务器独立读取验证",
      "summary": "桌面微信退出后，MaxNow 服务器使用已授权的学员会话成功读取怡睿韵身份及真实课表，验证同步不必依赖微信常开。"
    }
  ]
};
