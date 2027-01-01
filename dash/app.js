const DATA_URL = "./data/dashboard.json";
const LAST30_URL = "./data/last-30.json";
const WIKI_TODO_URL = "./data/wiki-todos.json";
const OPENCLAW_USAGE_URL = "./data/openclaw-usage.json";
const TOKEN_USAGE_URL = "./data/token-usage.json";
const MARKET_INDICES_URL = "./data/market-indices.json";
const PROJECT_META_URL = "./data/project-meta.json";
const PROJECT_STATUS_URL = "./data/project-status.json";
const RICKY_URL = "./data/ricky.json";
const LIFE_FOODS_URL = "./data/life-foods.json";
const BALLET_URL = "./data/ballet.json";
const BALLET_SESSION_URL = "./data/ballet-session.json";
const CLOUD_STATUS_URL = "./data/cloud-status.json";
const BALLET_BOOKING_FAST_URL = "./data/ballet-booking-fast.json";
const BALLET_WEEK_TEMPLATE_URL = "./assets/ballet-week-cover/template.json";
const BALLET_WEEK_FALLBACK_CONFIG = {
  templateVersion: "v1",
  timezone: "Asia/Shanghai",
  anchorMonday: "2026-07-27",
  anchorWeek: 2,
};
const LEAFLET_CSS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const LEAFLET_JS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const DATA_AUTO_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const DATA_SOURCE_REUSE_MS = 60 * 1000;
const DATA_REQUEST_TIMEOUT_MS = 12000;
const BALLET_WEEK_IMAGE_LOAD_TIMEOUT_MS = 20 * 1000;
const BALLET_SESSION_PUBLISH_STALE_MS = 15 * 60 * 1000;
const BALLET_SESSION_NEXT_RUN_INTERVAL_MINUTES = 20;
const DATA_CACHE_PREFIX = "maxnow:last-good:v1:";
try { localStorage.removeItem(`${DATA_CACHE_PREFIX}dounai`); } catch {}

const DATA_SOURCE_OPTIONS = {
  weather: {
    label: "天气",
    staleAfterHours: 72,
    updatedAt: (data) => data.weather?.updatedAt,
    hasData: (data) => Boolean(data.weather?.condition),
  },
  last30: {
    label: "Last-30",
    staleAfterHours: 168,
    updatedAt: (data) => data.updatedAt,
    hasData: (data) => hasEntries(data.today?.items) || hasEntries(data.week?.items) || hasEntries(data.last30?.mainlines),
  },
  wiki: {
    label: "Wiki",
    staleAfterHours: 72,
    updatedAt: (data) => data.synced_at || data.updated_at,
    hasData: (data) => Boolean((data.tasks || []).length),
  },
  market: {
    label: "市场",
    staleAfterHours: 72,
    updatedAt: (data) => data.updatedAt,
    hasData: (data) => Boolean((data.indices || []).length),
  },
  version: {
    label: "版本",
    staleAfterHours: 72,
    updatedAt: (data) => data.updatedAt,
    hasData: (data) => Boolean(data.version),
  },
  roadmap: {
    label: "Roadmap",
    staleAfterHours: 168,
    updatedAt: (data) => data.generatedAt,
    hasData: (data) => Boolean((data.mainlines || []).length || (data.actions || []).length),
  },
  token: {
    label: "Token",
    staleAfterHours: 72,
    updatedAt: (data) => data.updatedAt,
    hasData: (data) => Boolean((data.days || []).length),
  },
  ricky: {
    label: "同行记",
    staleAfterHours: 72,
    updatedAt: (data) => data.synced_at || data.updated_at,
    hasData: (data) => Boolean((data.places || []).length || (data.records || []).length),
  },
  life: {
    label: "生活",
    staleAfterHours: 72,
    updatedAt: (data) => data.synced_at || data.updated_at,
    hasData: (data) => Boolean((data.sections || []).length),
  },
  ballet: {
    label: "芭蕾",
    staleAfterHours: 36,
    updatedAt: (data) => data.dataAsOf || data.sync?.lastSuccessAt,
    hasData: (data) =>
      Boolean(
        Number(data.summary?.classes ?? data.summary?.totalClasses ?? 0) ||
          (data.records || []).length ||
          (Array.isArray(data.upcoming) ? data.upcoming.length : (data.upcoming?.records || []).length) ||
          (data.timetable?.days || []).some((day) => (day.records || []).length) ||
          data.nextClass ||
          data.summary?.nextClass,
      ),
  },
};

const fallbackData = window.MAXNOW_DASHBOARD_DATA || {};
const fallbackLast30 = window.MAXNOW_LAST30_DATA || {};
const fallbackWikiTodo = window.MAXNOW_WIKI_TODO_DATA || { tasks: [] };
const fallbackOpenclawUsage = window.MAXNOW_OPENCLAW_USAGE_DATA || { days: [] };
const fallbackTokenUsage = window.MAXNOW_TOKEN_USAGE_DATA || { days: [] };
const fallbackMarketIndices = window.MAXNOW_MARKET_INDICES_DATA || { indices: [] };
const fallbackProjectMeta = window.MAXNOW_PROJECT_META_DATA || { recentUpdates: [] };
const fallbackProjectStatus = window.MAXNOW_PROJECT_STATUS_DATA || { mainlines: [], actions: [] };
const fallbackRicky = window.MAXNOW_RICKY_DATA || { stats: [], places: [], records: [] };
const fallbackLifeFoods = window.MAXNOW_LIFE_FOODS_DATA || { sections: [] };
const fallbackBallet = window.MAXNOW_BALLET_DATA || {
  sync: { cacheState: "unavailable", lastAttemptStatus: "waiting" },
  summary: {},
  aggregates: {},
  records: [],
  upcoming: { records: [] },
  timetable: { days: [] },
  week: {},
  membership: { cards: [] },
};
const fallbackBalletSession = window.MAXNOW_BALLET_SESSION_DATA || {
  schemaVersion: 1,
  timezone: "Asia/Shanghai",
  status: "unknown",
  refreshIntervalMinutes: 25,
};
const fallbackBalletBookingFast =
  window.MAXNOW_BALLET_BOOKING_FAST_DATA || {
    schemaVersion: 1,
    enabled: false,
    planMode: "weekly-rules",
    coursePriorityOrder: ["芭蕾 L2", "软开 / 软开课", "芭蕾 L1.5"],
    priorityOrder: ["周二", "周三", "周四", "周五", "周六"],
    prioritySummary: "按周二至周六逐日处理，每天依次为芭蕾 L2 → 软开 / 软开课 → 芭蕾 L1.5；所有日期不限老师，同课型按开始时间排序；周二至周五仅 18:40 后、周六仅 19:10 前结束；软开严格排除软开专项 / 软开-胯；教室按大教室 > 小教室兜底",
    targets: [],
    lastStatus: "waiting",
  };

let dashboardData = fallbackData;
let last30Data = fallbackLast30;
let wikiTodoData = fallbackWikiTodo;
let openclawUsageData = fallbackOpenclawUsage;
let tokenUsageData = fallbackTokenUsage;
let marketIndicesData = fallbackMarketIndices;
let projectMetaData = fallbackProjectMeta;
let projectStatusData = fallbackProjectStatus;
let rickyData = fallbackRicky;
let lifeFoodsData = fallbackLifeFoods;
let balletData = fallbackBallet;
const selectedMembershipKeys = { lijun: "", yiruiyun: "" };
let balletSessionData = fallbackBalletSession;
let balletBookingFastData = fallbackBalletBookingFast;
let wikiTodoError = "";
let activeTokenRange = "1d";
let weatherMetaFitFrame = 0;
let rickyMap = null;
let rickyMarkerLayer = null;
let lifePickTimer = 0;
let lifeWheelAnimations = [];
const dataSourcePromises = new Map();
let leafletPromise = null;
let balletWeekConfigPromise = null;
let balletWeekCoverCache = null;
let balletWeekCoverPromise = null;
let balletWeekWarmupHandle = 0;
const BALLET_PLAN_WEEK_MIN_OFFSET = -2;
const BALLET_PLAN_WEEK_MAX_OFFSET = 2;
const BALLET_PLAN_WEEK_LABELS = new Map([
  [-2, "两周前"],
  [-1, "上周"],
  [0, "本周"],
  [1, "下周"],
  [2, "两周后"],
]);
let balletPlanWeekOffset = 0;
const timetableFocus = {
  ballet: { teacher: "", days: [] },
  school: { teacher: "", days: [] },
};
const browserDataHealth = new Map();

const lifeFoodTones = ["cyan", "orange", "green", "purple", "blue"];
let activeBalletPeriod = "all";
const balletDistributionSort = { "course-types": "classes", levels: "classes", teachers: "classes" };

const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];

const emptyTemplate = qs("#empty-template");
const refreshButton = qs("#refresh-button");
const viewTitle = qs("#view-title");

function dateKeyInTimeZone(date = new Date(), timeZone = "Asia/Shanghai") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

function utcDayFromDateKey(dateKey = "") {
  const match = String(dateKey).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return Number.NaN;
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function dateKeyFromUtcDay(utcDay) {
  const date = new Date(utcDay);
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function formatBalletWeekDate(dateKey = "") {
  const match = String(dateKey).match(/^\d{4}-(\d{2})-(\d{2})$/);
  return match ? `${Number(match[1])}月${Number(match[2])}日` : dateKey;
}

function getBalletWeekInfo(config = BALLET_WEEK_FALLBACK_CONFIG, date = new Date()) {
  const timezone = config.timezone || BALLET_WEEK_FALLBACK_CONFIG.timezone;
  const currentUtcDay = utcDayFromDateKey(dateKeyInTimeZone(date, timezone));
  const anchorUtcDay = utcDayFromDateKey(config.anchorMonday || BALLET_WEEK_FALLBACK_CONFIG.anchorMonday);
  const weekOffset = Math.floor((currentUtcDay - anchorUtcDay) / (7 * 86400000));
  const week = Math.max(1, Number(config.anchorWeek || BALLET_WEEK_FALLBACK_CONFIG.anchorWeek) + weekOffset);
  const mondayUtcDay = anchorUtcDay + weekOffset * 7 * 86400000;
  return {
    week,
    monday: dateKeyFromUtcDay(mondayUtcDay),
    sunday: dateKeyFromUtcDay(mondayUtcDay + 6 * 86400000),
  };
}

function updateBalletWeekDialogRange(config = BALLET_WEEK_FALLBACK_CONFIG) {
  const info = getBalletWeekInfo(config);
  setText("#ballet-week-dialog-range", `${formatBalletWeekDate(info.monday)}–${formatBalletWeekDate(info.sunday)} · 周一至周日`);
}

function updateBalletWeekTrigger(config = BALLET_WEEK_FALLBACK_CONFIG) {
  const info = getBalletWeekInfo(config);
  if (balletWeekCoverCache && balletWeekCoverCache.week !== info.week) balletWeekCoverCache = null;
  setText("#ballet-week-trigger-number", info.week);
  setText("#ballet-week-dialog-number", info.week);
  updateBalletWeekDialogRange(config);
  const trigger = qs("#ballet-week-trigger");
  if (trigger) trigger.setAttribute("aria-label", `打开芭蕾周记录 week ${info.week} 封面`);
  return info;
}

async function loadBalletWeekConfig({ force = false } = {}) {
  if (force) balletWeekConfigPromise = null;
  if (balletWeekConfigPromise) return balletWeekConfigPromise;
  balletWeekConfigPromise = fetch(BALLET_WEEK_TEMPLATE_URL, { cache: "no-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(`模板配置请求失败 (${response.status})`);
      return response.json();
    })
    .then((config) => {
      if (
        !config.templateFile
        || !config.digitsManifest
        || !Number(config.width)
        || !Number(config.height)
      ) {
        throw new Error("模板配置不完整");
      }
      updateBalletWeekTrigger(config);
      return config;
    })
    .catch((error) => {
      balletWeekConfigPromise = null;
      throw error;
    });
  return balletWeekConfigPromise;
}

function loadBalletWeekImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    const timeout = window.setTimeout(() => {
      image.src = "";
      reject(new Error(`图片素材加载超时：${url.pathname.split("/").pop()}`));
    }, BALLET_WEEK_IMAGE_LOAD_TIMEOUT_MS);
    image.onload = () => {
      window.clearTimeout(timeout);
      resolve(image);
    };
    image.onerror = () => {
      window.clearTimeout(timeout);
      reject(new Error(`图片素材加载失败：${url.pathname.split("/").pop()}`));
    };
    image.src = url.href;
  });
}

function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("PNG 生成失败"));
    }, "image/png");
  });
}

function setBalletWeekActionsDisabled(disabled) {
  [qs("#ballet-week-copy"), qs("#ballet-week-download")].forEach((button) => {
    if (button) button.disabled = disabled;
  });
}

function setBalletWeekStatus(message) {
  const status = qs("#ballet-week-status");
  if (status) status.textContent = message;
}

async function buildBalletWeekCover() {
  const canvas = qs("#ballet-week-canvas");
  if (!canvas) return null;
  setBalletWeekActionsDisabled(true);
  setBalletWeekStatus("正在加载本周封面素材…");

  try {
    const config = await loadBalletWeekConfig();
    const info = updateBalletWeekTrigger(config);
    const cacheKey = `${config.templateVersion}:${info.week}`;
    if (balletWeekCoverCache?.key === cacheKey) {
      setBalletWeekStatus("已从本页缓存读取 · 1280 × 1710 PNG");
      setBalletWeekActionsDisabled(false);
      return balletWeekCoverCache;
    }

    const configUrl = new URL(BALLET_WEEK_TEMPLATE_URL, window.location.href);
    const templateUrl = new URL(config.templateFile, configUrl);
    const digitsManifestUrl = new URL(config.digitsManifest, configUrl);
    const [templateImage, digitsResponse] = await Promise.all([
      loadBalletWeekImage(templateUrl),
      fetch(digitsManifestUrl, { cache: "force-cache" }),
    ]);
    if (!digitsResponse.ok) throw new Error(`手绘数字配置请求失败 (${digitsResponse.status})`);
    const digitsManifest = await digitsResponse.json();
    const digitText = String(info.week);
    const digitImages = await Promise.all(
      [...digitText].map((digit) => {
        const asset = digitsManifest.digits?.[digit];
        if (!asset?.file) throw new Error(`缺少手绘数字 ${digit}`);
        return loadBalletWeekImage(new URL(asset.file, digitsManifestUrl));
      }),
    );

    canvas.width = Number(config.width);
    canvas.height = Number(config.height);
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("浏览器不支持图片合成");
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(templateImage, 0, 0, canvas.width, canvas.height);

    const scale = Number(config.digitScale || 0.4);
    const gap = Number(config.digitGap || 0);
    const widths = digitImages.map((image) => image.naturalWidth * scale);
    const totalWidth = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, digitImages.length - 1) * gap;
    let x = Number(config.numberCenterX) - totalWidth / 2;
    const y = Number(config.numberBaselineY) - Number(digitsManifest.baseline) * scale;
    digitImages.forEach((image, index) => {
      context.drawImage(image, x, y, image.naturalWidth * scale, image.naturalHeight * scale);
      x += widths[index] + gap;
    });

    await new Promise((resolve) => requestAnimationFrame(resolve));
    const blob = await canvasToPngBlob(canvas);
    balletWeekCoverCache = {
      key: cacheKey,
      blob,
      week: info.week,
      filename: `芭蕾周记录-week-${info.week}.png`,
    };
    setBalletWeekStatus("已生成 · 1280 × 1710 PNG · 本周结果仅在当前页面缓存");
    setBalletWeekActionsDisabled(false);
    return balletWeekCoverCache;
  } catch (error) {
    balletWeekCoverCache = null;
    setBalletWeekStatus(`生成失败：${error.message || error}`);
    setBalletWeekActionsDisabled(false);
    return null;
  }
}

function renderBalletWeekCover() {
  if (balletWeekCoverPromise) return balletWeekCoverPromise;
  balletWeekCoverPromise = buildBalletWeekCover().finally(() => {
    balletWeekCoverPromise = null;
  });
  return balletWeekCoverPromise;
}

function warmBalletWeekCover() {
  balletWeekWarmupHandle = 0;
  if (getActiveView() !== "ballet") return;
  if (!balletWeekCoverCache && !balletWeekCoverPromise) renderBalletWeekCover();
}

function scheduleBalletWeekCoverWarmup() {
  if (balletWeekCoverCache || balletWeekCoverPromise || balletWeekWarmupHandle) return;
  if ("requestIdleCallback" in window) {
    balletWeekWarmupHandle = window.requestIdleCallback(warmBalletWeekCover, { timeout: 1200 });
    return;
  }
  balletWeekWarmupHandle = window.setTimeout(warmBalletWeekCover, 120);
}

const weatherIcons = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 18H8a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.4 2.6A3.2 3.2 0 0 1 17.5 18Z"/></svg>',
  rain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15H8a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.4 2.6A3.2 3.2 0 0 1 17.5 15Z"/><path d="M8 19l-1 2M13 18l-1 2M18 19l-1 2"/></svg>',
  storm: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 14.8H8a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.4 2.6A3.2 3.2 0 0 1 17.5 14.8Z"/><path d="m12.5 14-2.2 4h3l-1.8 3.5"/></svg>',
  snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 15H8a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.4 2.6A3.2 3.2 0 0 1 17.5 15Z"/><path d="M8 20h.01M12 19h.01M16 20h.01"/></svg>',
  fog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 14H8a4.5 4.5 0 1 1 .9-8.9 6 6 0 0 1 11.4 2.6A3.2 3.2 0 0 1 17.5 14Z"/><path d="M4 18h16M6 21h12"/></svg>',
};

const copy = {
  unnamedTask: "\u672a\u547d\u540d\u4e8b\u9879",
  unnamedInfo: "\u672a\u547d\u540d\u4fe1\u606f",
  item: "\u4e8b\u9879",
  open: "\u6253\u5f00",
  waitBrief: "\u7b49\u5f85 OpenClaw \u5199\u5165\u4eca\u5929\u7684\u6458\u8981\u3002",
  waiting: "\u7b49\u5f85",
  syncWaiting: "\u7b49\u5f85\u6570\u636e\u540c\u6b65",
  noData: "\u6682\u65e0\u6570\u636e",
  taskCount: "\u6761\u4e8b\u9879",
  checkWaiting: "\u7b49\u5f85\u68c0\u6d4b",
  sync: "\u7b49\u5f85\u540c\u6b65",
  hour24: "24\u5c0f\u65f6",
  day1: "1d",
  noHoliday: "\u4eca\u65e5\u65e0\u8282\u65e5",
  noUpcomingSpecialDate: "\u6682\u65e0\u5f85\u5230\u7279\u6b8a\u65e5",
  updatedAt: "\u66f4\u65b0\u4e8e",
  ledgerMergedAt: "\u603b\u8d26\u5408\u5e76\u4e8e",
  noNote: "\u6682\u65e0\u8bf4\u660e\u3002",
  tokenTitle: "Token \u7528\u91cf",
  cloudTitle: "\u4e91\u670d\u52a1",
  rickyTitle: "\u6211\u548c Ricky",
  lifeTitle: "\u751f\u6d3b",
  balletTitle: "舞蹈",
  today: "\u4eca\u5929",
  energy: "\u8282\u594f",
  focus: "\u7126\u70b9",
  updatedAtShort: "\u66f4\u65b0",
  statusSnapshot: "\u72b6\u6001\u5feb\u7167",
  wikiTodoReady: "\u5df2\u8bfb\u53d6",
  wikiTodoFailed: "\u8bfb\u53d6\u5931\u8d25",
  wikiTodoEmpty: "\u6682\u65e0\u672a\u5b8c\u6210\u5f85\u529e",
  todayTodoEmpty: "\u4eca\u5929\u6682\u65e0\u660e\u786e\u6267\u884c\u65e5\u671f\u7684\u5f85\u529e",
  noTodayExecution: "\u6682\u65e0\u660e\u786e\u6267\u884c\u65e5\u671f",
  dueAt: "\u622a\u6b62",
  rickyEmptyPlaces: "\u8fd8\u6ca1\u6709\u5199\u5165\u5730\u70b9\u3002",
  rickyEmptyRecords: "\u8fd8\u6ca1\u6709\u5199\u5165\u65c5\u884c\u8bb0\u5f55\u3002",
  lifeNoFoods: "\u8fd8\u6ca1\u6709\u5199\u5165\u5019\u9009\u83dc\u54c1\u3002",
  lifePickFirst: "\u5148\u9009\u4e00\u70b9\u5403\u7684",
  lifePickEmpty: "\u5148\u52fe\u9009\u81f3\u5c11\u4e00\u4e2a\u5019\u9009",
};

function formatToken(value) {
  if (!Number.isFinite(value)) return "--";
  if (value >= 1000000000) return `${(value / 1000000000).toFixed(value >= 10000000000 ? 1 : 2)}B`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(value >= 10000000 ? 0 : 1)}M`;
  if (value >= 1000) return `${Math.round(value / 1000)}K`;
  return String(value);
}

function formatCost(value) {
  if (!Number.isFinite(value)) return "--";
  if (value >= 1) return `$${value.toFixed(2)}`;
  if (value >= 0.01) return `$${value.toFixed(3)}`;
  if (value > 0) return `$${value.toFixed(4)}`;
  return "$0";
}

function formatPercent(value) {
  if (!Number.isFinite(value)) return "--";
  if (value >= 99.5) return `${value.toFixed(0)}%`;
  if (value >= 10) return `${value.toFixed(1)}%`;
  return `${value.toFixed(2)}%`;
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function recentLocalDateKeys(count) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - index);
    return localDateKey(date);
  });
}

function cloneLocalDate(date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addLocalDays(date, days) {
  const next = cloneLocalDate(date);
  next.setDate(next.getDate() + days);
  return next;
}

function formatDateOnly(value) {
  const dateText = String(value || "").trim();
  return dateText ? dateText.slice(0, 10) : "--";
}

function formatActiveDuration(value) {
  const seconds = Math.max(0, Number(value || 0));
  if (!Number.isFinite(seconds)) return "--";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

function formatDateShort(date = "") {
  return date.slice(5) || "--";
}

function formatTimeShort(value = "") {
  const match = String(value).match(/(\d{1,2}:\d{2})/);
  return match ? match[1] : "";
}

function parseLocalDateTime(value = "") {
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!match) return null;
  const [, year, month, day, hour = "0", minute = "0"] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
  return Number.isNaN(date.getTime()) ? null : date;
}

function hasEntries(value) {
  if (Array.isArray(value)) return value.length > 0;
  if (value && typeof value === "object") return Object.values(value).some(hasEntries);
  return Boolean(value);
}

function dataHealthStatus(options, data) {
  const updatedAt = options.updatedAt(data) || "";
  const updatedDate = parseLocalDateTime(normalizeSourceUpdatedAt(updatedAt));
  if (!updatedDate) return { status: "unsynced", statusLabel: "尚未同步", updatedAt };
  const ageHours = (Date.now() - updatedDate.getTime()) / (60 * 60 * 1000);
  if (!Number.isFinite(ageHours) || ageHours > options.staleAfterHours) {
    return { status: "stale", statusLabel: "数据过期", updatedAt };
  }
  if (!options.hasData(data)) return { status: "empty", statusLabel: "暂无记录", updatedAt };
  return { status: "fresh", statusLabel: "已同步", updatedAt };
}

function updateBrowserDataHealth(key, data, error = "") {
  const options = DATA_SOURCE_OPTIONS[key];
  if (!options) return;
  if (error) {
    const updatedAt = options.updatedAt(data) || "";
    browserDataHealth.set(key, {
      key,
      label: options.label,
      status: "failed",
      statusLabel: "请求失败",
      updatedAt,
      staleAfterHours: options.staleAfterHours,
      error,
    });
    return;
  }
  if (key === "ballet") {
    const attempt = String(data.sync?.lastAttemptStatus || "").toLowerCase();
    const updatedAt = options.updatedAt(data) || "";
    if (attempt === "auth_required") {
      browserDataHealth.set(key, {
        key,
        label: options.label,
        status: "failed",
        statusLabel: "需要重新登录",
        updatedAt,
        staleAfterHours: options.staleAfterHours,
        error: "auth_required",
      });
      return;
    }
    if (attempt && !["never", "success", "waiting", "pending", "idle"].includes(attempt)) {
      browserDataHealth.set(key, {
        key,
        label: options.label,
        status: "failed",
        statusLabel: "更新失败",
        updatedAt,
        staleAfterHours: options.staleAfterHours,
        error: "upstream_sync_failed",
      });
      return;
    }
  }
  browserDataHealth.set(key, {
    key,
    label: options.label,
    staleAfterHours: options.staleAfterHours,
    error: "",
    ...dataHealthStatus(options, data),
  });
}

function readLastGood(key) {
  try {
    const cached = JSON.parse(localStorage.getItem(`${DATA_CACHE_PREFIX}${key}`) || "null");
    return cached?.data || null;
  } catch (error) {
    return null;
  }
}

function saveLastGood(key, data) {
  try {
    localStorage.setItem(`${DATA_CACHE_PREFIX}${key}`, JSON.stringify({ savedAt: new Date().toISOString(), data }));
  } catch (error) {
    // The live response remains usable when browser storage is unavailable or full.
  }
}

function isTodayDateTime(value, now = new Date()) {
  const date = parseLocalDateTime(value);
  return Boolean(date && localDateKey(date) === localDateKey(now));
}

function getDayPhase(now = new Date()) {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const phases = [
    { until: 360, label: "\u6df1\u591c\u6536\u675f", note: "\u8f7b\u91cf\u8bb0\u5f55\uff0c\u522b\u786c\u625b" },
    { until: 540, label: "\u65e9\u95f4\u542f\u52a8", note: "\u786e\u8ba4\u4eca\u65e5\u5224\u65ad" },
    { until: 720, label: "\u4e0a\u5348\u63a8\u8fdb", note: "\u9002\u5408\u5904\u7406\u4e3b\u7ebf" },
    { until: 840, label: "\u5348\u95f4\u7f13\u51b2", note: "\u964d\u4f4e\u5207\u6362\u6210\u672c" },
    { until: 1080, label: "\u4e0b\u5348\u63a8\u8fdb", note: "\u7ee7\u7eed\u843d\u5730\u4e8b\u9879" },
    { until: 1320, label: "\u665a\u95f4\u590d\u76d8", note: "\u6536\u675f\u8bb0\u5f55\u548c\u660e\u65e5\u5165\u53e3" },
    { until: 1440, label: "\u591c\u95f4\u6536\u5c3e", note: "\u4fdd\u7559\u4e0a\u4e0b\u6587" },
  ];
  const phase = phases.find((item) => minutes < item.until) || phases[phases.length - 1];
  return {
    ...phase,
    progress: Math.max(0, Math.min(100, Math.round((minutes / 1440) * 100))),
  };
}

function updateTodaySource(source) {
  const card = qs("#overview");
  if (card) card.dataset.freshness = source.state;
  setText("#today-freshness", source.label);
  setText("#today-updated", source.detail);
  return source;
}

function updateTodayPhase() {
  const phase = getDayPhase();
  const now = new Date();
  const nowText = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const progressPercent = `${phase.progress}%`;
  const progressAngle = `${phase.progress * 3.6}deg`;
  setText("#today-phase", phase.label);
  setText("#today-phase-note", phase.note);
  setText("#today-pulse-now", nowText);
  setText("#today-pulse-percent", progressPercent);
  const meter = qs(".summary-live-meter");
  if (meter) {
    meter.style.setProperty("--today-progress-angle", progressAngle);
    meter.title = `今日进度 ${nowText} / ${phase.progress}%`;
    meter.setAttribute("aria-label", `当前时间 ${nowText}，今天已过去 ${phase.progress}%`);
  }
  return phase;
}

function setText(selector, value) {
  const element = qs(selector);
  if (element) element.textContent = value ?? "";
}

function setTitle(selector, value) {
  const element = qs(selector);
  if (element) element.title = value ?? "";
}

function clearAndFill(container, builder, items) {
  if (!container) return;
  container.replaceChildren();

  if (!items?.length) {
    container.appendChild(emptyTemplate.content.cloneNode(true));
    return;
  }

  items.forEach((item) => container.appendChild(builder(item)));
}

function createTask(task) {
  const article = document.createElement("article");
  article.className = "task-item";
  article.dataset.status = task.status || "active";
  article.dataset.tone = getTone(task.label || task.status || task.title);
  article.innerHTML = `
    <span class="task-dot" aria-hidden="true"></span>
    <div>
      <p class="item-title"></p>
      <p class="item-copy"></p>
    </div>
    <span class="item-tag"></span>
  `;
  article.querySelector(".item-title").textContent = task.title || copy.unnamedTask;
  article.querySelector(".item-copy").textContent = task.note || "";
  article.querySelector(".item-tag").textContent = task.label || copy.item;
  return article;
}

function createFeed(feed) {
  const article = document.createElement("article");
  article.className = "feed-item";
  article.dataset.tone = getTone(feed.source || feed.title);
  article.innerHTML = `
    <div class="item-head">
      <p class="item-title"></p>
      <span class="item-tag"></span>
    </div>
    <p class="item-copy"></p>
  `;
  article.querySelector(".item-tag").textContent = feed.source || "Note";
  article.querySelector(".item-title").textContent = feed.title || copy.unnamedInfo;
  article.querySelector(".item-copy").textContent = feed.summary || "";
  appendLink(article, feed.url);
  return article;
}

function createAiNewsItem(item) {
  const article = document.createElement("article");
  article.className = "ai-news-item";
  article.dataset.tone = getTone(item.signal || item.source);
  article.innerHTML = `
    <div class="item-head">
      <p class="item-title"></p>
      <div class="item-head-meta">
        <span class="item-tag"></span>
        <time></time>
      </div>
    </div>
    <p class="item-copy"></p>
  `;
  article.querySelector(".item-tag").textContent = item.source || "AI";
  article.querySelector("time").textContent = item.publishedAt || "";
  article.querySelector(".item-title").textContent = item.title || copy.unnamedInfo;
  article.querySelector(".item-copy").textContent = item.summary || "";
  appendLink(article, item.url);
  return article;
}

function createLast30Item(item) {
  const article = document.createElement(item.url ? "a" : "article");
  article.className = "last30-item";
  article.dataset.tone = getTone(item.status || item.confidence || item.source || item.title);
  if (item.url) {
    article.href = item.url;
    article.target = "_blank";
    article.rel = "noopener noreferrer";
    article.setAttribute("aria-label", `${copy.open} ${item.title || copy.unnamedInfo}`);
  }
  article.innerHTML = `
    <div class="last30-item-head">
      <p class="item-title"></p>
      <span class="item-tag"></span>
    </div>
    <p class="item-copy"></p>
    <div class="last30-meta" aria-label="来源">
      <span data-role="source"></span>
    </div>
  `;
  article.querySelector(".item-title").textContent = item.title || copy.unnamedInfo;
  article.querySelector(".item-copy").textContent = item.summary || item.note || "";
  article.querySelector(".item-tag").textContent = item.needsOwnerConfirm
    ? "\u5f85\u786e\u8ba4"
    : item.date || item.status || item.source || copy.item;
  article.querySelector('[data-role="source"]').textContent = [item.source, item.sourceType].filter(Boolean).join(" · ") || copy.item;
  return article;
}

function createWikiTodoItem(task) {
  const article = document.createElement("article");
  article.className = "wiki-todo-item";
  article.dataset.tone = getTone(task.module || task.status || task.title);
  article.innerHTML = `
    <div>
      <p class="item-title"></p>
      <p class="item-copy"></p>
    </div>
    <span class="item-tag"></span>
  `;

  const dueText = task.due_at ? `${copy.dueAt} ${task.due_at}` : task.status || copy.item;
  article.querySelector(".item-title").textContent = task.title || copy.unnamedTask;
  article.querySelector(".item-copy").textContent = task.module || task.source_file || "";
  article.querySelector(".item-tag").textContent = dueText;
  return article;
}

function formatTodayTodoDue(task) {
  const dueDate = String(task.due_at || "").slice(0, 10);
  if (!dueDate) return task.status || copy.item;
  return dueDate === localDateKey() ? "\u4eca\u5929" : `${copy.dueAt} ${dueDate}`;
}

function createTodayTodoItem(task) {
  const article = createWikiTodoItem(task);
  article.classList.add("today-todo-item");
  article.dataset.tone = getTone(task.module || task.status || task.title);
  article.querySelector(".item-tag").textContent = formatTodayTodoDue(task);
  return article;
}

function createProjectUpdateItem(item) {
  const article = document.createElement("article");
  article.className = "project-update-item";
  article.innerHTML = `
    <div>
      <p class="item-title"></p>
      <p class="item-copy"></p>
    </div>
    <span class="item-tag"></span>
  `;
  article.querySelector(".item-title").textContent = item.title || copy.unnamedInfo;
  article.querySelector(".item-copy").textContent = item.summary || "";
  article.querySelector(".item-tag").textContent = item.date || "Update";
  return article;
}

function formatMarketPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "--";
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatMarketSigned(value, digits = 2) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "--";
  const sign = amount > 0 ? "+" : "";
  return `${sign}${amount.toFixed(digits)}`;
}

function marketDirection(item) {
  const percent = Number(item.changePercent);
  if (percent > 0) return "up";
  if (percent < 0) return "down";
  return "flat";
}

function createMarketSparkline(item) {
  const trend = Array.isArray(item.trend) ? item.trend : [];
  const values = trend.map((point) => Number(point.value)).filter(Number.isFinite);
  const previousClose = Number(item.previousClose);
  if (values.length < 2) {
    return '<svg class="market-sparkline-svg" viewBox="0 0 150 44" role="img" aria-label="暂无走势"><line class="market-baseline" x1="4" y1="22" x2="146" y2="22" /></svg>';
  }

  const width = 150;
  const height = 44;
  const padding = 4;
  const min = Math.min(...values, Number.isFinite(previousClose) ? previousClose : values[0]);
  const max = Math.max(...values, Number.isFinite(previousClose) ? previousClose : values[0]);
  const range = max - min || 1;
  const yFor = (value) => padding + (height - padding * 2) - ((value - min) / range) * (height - padding * 2);
  const points = values.map((value, index) => {
    const x = padding + (values.length <= 1 ? 0 : (index / (values.length - 1)) * (width - padding * 2));
    return { x, y: yFor(value) };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padding} L ${points[0].x.toFixed(1)} ${height - padding} Z`;
  const baselineY = Number.isFinite(previousClose) ? yFor(previousClose) : height / 2;
  const direction = marketDirection(item);

  return `
    <svg class="market-sparkline-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="指数走势">
      <line class="market-baseline" x1="${padding}" y1="${baselineY.toFixed(1)}" x2="${width - padding}" y2="${baselineY.toFixed(1)}" />
      <path class="market-sparkline-fill" data-direction="${direction}" d="${areaPath}" />
      <path class="market-sparkline-line" data-direction="${direction}" d="${linePath}" />
    </svg>
  `;
}

function createMarketIndexItem(item) {
  const article = document.createElement("article");
  const direction = marketDirection(item);
  article.className = "market-item";
  article.dataset.direction = direction;
  article.title = [item.source || "", item.updatedAt ? `${copy.updatedAtShort} ${item.updatedAt}` : "", item.stale ? item.lastError || "stale" : ""]
    .filter(Boolean)
    .join(" · ");
  article.innerHTML = `
    <div class="market-name">
      <strong></strong>
      <small></small>
    </div>
    <div class="market-sparkline"></div>
    <div class="market-value">
      <strong></strong>
      <small></small>
    </div>
  `;
  article.querySelector(".market-name strong").textContent = item.name || copy.item;
  article.querySelector(".market-name small").textContent = item.displaySymbol || item.symbol || "--";
  article.querySelector(".market-sparkline").innerHTML = createMarketSparkline(item);
  article.querySelector(".market-value strong").textContent = `${formatMarketSigned(item.changePercent)}%`;
  article.querySelector(".market-value small").textContent = formatMarketPrice(item.price);
  return article;
}

function renderMarketIndices() {
  const indices = Array.isArray(marketIndicesData.indices) ? marketIndicesData.indices : [];
  setText("#market-updated", marketIndicesData.updatedAt ? `${formatTimeShort(marketIndicesData.updatedAt)} 更新` : copy.syncWaiting);
  clearAndFill(qs("#market-list"), createMarketIndexItem, indices);
}

function createRickyStatItem(item) {
  const article = document.createElement("article");
  article.innerHTML = `
    <span></span>
    <strong></strong>
    <small></small>
  `;
  article.querySelector("span").textContent = item.label || copy.item;
  article.querySelector("strong").textContent = item.value ?? "--";
  article.querySelector("small").textContent = item.unit || "";
  return article;
}

function createRickyPlaceItem(place) {
  const article = document.createElement("article");
  article.className = "ricky-place-item";
  article.dataset.tone = getTone(place.tone || place.country || place.city || place.name);
  article.innerHTML = `
    <div class="item-head">
      <p class="item-title"></p>
      <span class="item-tag"></span>
    </div>
    <p class="item-copy"></p>
  `;
  article.querySelector(".item-title").textContent = place.name || place.city || copy.unnamedInfo;
  article.querySelector(".item-tag").textContent = place.date || place.country || copy.item;
  article.querySelector(".item-copy").textContent = place.note || [place.city, place.country].filter(Boolean).join(" · ");
  appendLink(article, place.url || place.photoUrl);
  return article;
}

function createRickyRecordItem(record) {
  const article = document.createElement("article");
  article.className = "ricky-record-item";
  article.dataset.tone = getTone(record.tone || record.type || record.title);
  article.innerHTML = `
    <div class="item-head">
      <p class="item-title"></p>
      <span class="item-tag"></span>
    </div>
    <p class="item-copy"></p>
  `;
  article.querySelector(".item-title").textContent = record.title || copy.unnamedInfo;
  article.querySelector(".item-tag").textContent = record.date || record.type || copy.item;
  article.querySelector(".item-copy").textContent = record.summary || record.note || "";
  appendLink(article, record.url || record.photoUrl);
  return article;
}

function appendLink(container, url) {
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = copy.open;
  container.appendChild(link);
}

function createSystemItem(item) {
  const article = document.createElement("article");
  article.className = "system-item";
  article.dataset.tone = getTone(item.key || item.value || item.name);
  const percent = getSystemPercent(item);
  if (percent !== null) article.classList.add("has-ring");
  article.dataset.health = getSystemHealth(item);
  article.innerHTML = `
    <div>
      <p class="item-title"></p>
      <p class="item-copy"></p>
    </div>
    <span class="system-value"></span>
  `;
  article.querySelector(".item-title").textContent = item.name || item.key || "System";
  article.querySelector(".item-copy").textContent = formatSystemNote(item);
  const value = article.querySelector(".system-value");
  if (percent !== null) {
    value.classList.add("system-ring");
    value.style.setProperty("--value", `${percent}%`);
    value.dataset.level = percent >= 85 ? "high" : percent >= 65 ? "medium" : "low";
    value.innerHTML = `<span>${percent}%</span>`;
  } else {
    value.textContent = item.value || "--";
  }
  return article;
}

function createCloudSystemItem(item) {
  const displayItem = { ...item };
  if (String(displayItem.key || displayItem.name || "").toLowerCase() === "nginx") {
    displayItem.note = "";
  }
  return createSystemItem(displayItem);
}

function getSystemPercent(item) {
  const text = String(item.value || "").trim();
  if (!text.endsWith("%")) return null;
  const value = Number.parseInt(text, 10);
  if (!Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, value));
}

function formatSystemNote(item) {
  if (item.key === "deploy") return "";
  const note = item.note || "";
  if (item.key === "cpu") {
    return note
      .replace("cores;", "核；")
      .replace("1/5/15 min load", "1/5/15 分钟负载")
      .replace("load", "负载");
  }
  if (item.key === "disk" || item.key === "memory") {
    return note.replace("available on", "可用，挂载点").replace("available", "可用");
  }
  return note;
}

function getSystemHealth(item) {
  const value = String(item.value || "").toLowerCase();
  const note = String(item.note || "").toLowerCase();
  if (["fail", "failed", "check", "alert", "not set"].includes(value)) return "bad";
  if (value === "unknown" || value === "pending" || value === "部分未知") return "unknown";
  if (item.key === "failure-log" && note.includes("[fail]")) return "bad";
  return "ok";
}

function getAutomationHealth(status = "") {
  const text = String(status).toLowerCase();
  if (text.includes("异常") || text.includes("fail") || text.includes("error")) return "bad";
  if (text.includes("注意") || text.includes("unknown") || text.includes("pending")) return "unknown";
  return "ok";
}

function getDataSyncStatus() {
  const serverSources = getSystemItem("data-health").sources || [];
  const merged = new Map(serverSources.map((source) => [source.key, source]));
  browserDataHealth.forEach((source, key) => merged.set(key, source));
  const items = [...merged.values()];
  const unhealthy = items.filter((item) => ["failed", "stale", "unsynced"].includes(item.status));
  const failed = unhealthy.filter((item) => item.status === "failed");
  const empty = items.filter((item) => item.status === "empty");
  const pending = items.filter((item) => item.status === "cached");
  const firstIssue = failed[0] || unhealthy[0];
  const label = unhealthy.length ? `${unhealthy.length} 个异常` : pending.length ? "更新中" : `${items.length}/${items.length} 正常`;
  const note = firstIssue
    ? `${firstIssue.label} ${firstIssue.statusLabel}${firstIssue.updatedAt ? ` · 保留 ${formatSourceUpdatedAt(firstIssue.updatedAt)}` : ""}`
    : pending.length
      ? "正在校验缓存，保留上次成功数据"
      : empty.length
        ? `${empty[0].label} 暂无记录（同步正常）`
        : "关键数据源已刷新";
  return { label, note, health: failed.length ? "bad" : unhealthy.length ? "unknown" : "ok", items };
}

function getTone(value = "") {
  const text = String(value).toLowerCase();
  if (text.includes("failure") || text.includes("fail") || text.includes("check")) return "red";
  if (text.includes("token") || text.includes("data") || text.includes("github")) return "blue";
  if (text.includes("auto") || text.includes("openclaw") || text.includes("skill")) return "cyan";
  if (text.includes("server") || text.includes("deploy") || text.includes("\u90e8\u7f72")) return "orange";
  if (text.includes("https") || text.includes("certificate") || text.includes("cron") || text.includes("timer")) return "green";
  if (text.includes("ai") || text.includes("official") || text.includes("openai")) return "purple";
  if (text.includes("wait") || text.includes("pending") || text.includes("\u7b49")) return "gray";
  if (text.includes("done") || text.includes("online") || text.includes("\u6b63\u5e38")) return "green";
  return "blue";
}

function getSystemItem(key) {
  return dashboardData.system?.find((item) => item.key === key) || {};
}

function getTokenRange(key = activeTokenRange) {
  const usage = getTokenUsage();
  const ranges = usage.ranges || [];
  return ranges.find((range) => range.key === key) || ranges[0] || {};
}

function updateSidebarTokenSummary(key = activeTokenRange) {
  setText("#sidebar-token-total", "\u7528\u91cf\u6982\u89c8");
}

function normalizeUsageDay(day) {
  return {
    ...day,
    input: Number(day.inputTokens || day.input || 0),
    output: Number(day.outputTokens || day.output || 0),
    cacheRead: Number(day.cacheReadTokens || day.cacheRead || 0),
    cacheBase: Number(day.cacheBaseTokens || day.cacheBase || Math.max(day.inputTokens || day.input || 0, day.cacheReadTokens || day.cacheRead || 0)),
    total: Number(day.totalTokens || day.total || 0),
    cost: Number(day.estimatedCostUsd || day.cost || 0),
    activeSeconds: Number(day.activeSeconds || 0),
    completedTurns: Number(day.completedTurns || 0),
  };
}

function sumUsage(days) {
  const summary = days.reduce(
    (sum, day) => ({
      input: sum.input + Number(day.input || 0),
      output: sum.output + Number(day.output || 0),
      cacheRead: sum.cacheRead + Number(day.cacheRead || 0),
      cacheBase: sum.cacheBase + Number(day.cacheBase || 0),
      total: sum.total + Number(day.total || 0),
      cost: sum.cost + Number(day.cost || 0),
      runs: sum.runs + Number(day.runs || 0),
      activeSeconds: sum.activeSeconds + Number(day.activeSeconds || 0),
      completedTurns: sum.completedTurns + Number(day.completedTurns || 0),
    }),
    { input: 0, output: 0, cacheRead: 0, cacheBase: 0, total: 0, cost: 0, runs: 0, activeSeconds: 0, completedTurns: 0 },
  );
  summary.cacheHitRate = summary.cacheBase > 0 ? (summary.cacheRead / summary.cacheBase) * 100 : NaN;
  return summary;
}

function formatDateLabel(dateText) {
  const parts = String(dateText || "").split("-");
  return parts.length === 3 ? `${Number(parts[1])}/${Number(parts[2])}` : dateText || "";
}

function formatMonthLabel(date) {
  return `${date.getMonth() + 1}\u6708`;
}

function emptyUsageDay(date) {
  return normalizeUsageDay({
    date,
    sources: [],
    bySource: [],
    byModel: [],
    byTask: [],
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheBaseTokens: 0,
    totalTokens: 0,
    estimatedCostUsd: 0,
    runs: 0,
    activeSeconds: 0,
    completedTurns: 0,
  });
}

function buildTokenActivityThresholds(values) {
  const sorted = values.filter((value) => value > 0).sort((a, b) => a - b);
  if (!sorted.length) return [];
  return [0.2, 0.4, 0.6, 0.8].map((ratio) => sorted[Math.min(sorted.length - 1, Math.floor((sorted.length - 1) * ratio))]);
}

function getTokenActivityLevel(value, thresholds) {
  if (!value || value <= 0) return 0;
  let level = 1;
  thresholds.forEach((threshold) => {
    if (value > threshold) level += 1;
  });
  return Math.min(level, 5);
}

function buildTokenActivity(dayByDate, options = {}) {
  const dayCount = Math.max(1, Number(options.dayCount || 60));
  const rowCount = Math.max(1, Number(options.rows || 7));
  const today = cloneLocalDate(new Date());
  const firstDay = addLocalDays(today, -(dayCount - 1));
  const todayKey = localDateKey(today);
  const cells = Array.from({ length: dayCount }, (_, index) => {
    const date = addLocalDays(firstDay, index);
    const dateKey = localDateKey(date);
    const existing = dayByDate.get(dateKey);
    const day = existing || emptyUsageDay(dateKey);
    const total = Number(day.total || 0);
    return {
      date: dateKey,
      column: Math.floor(index / rowCount),
      row: index % rowCount,
      isEmpty: !existing,
      isToday: dateKey === todayKey,
      total,
      runs: Number(day.runs || 0),
      value: total,
    };
  });

  const thresholds = buildTokenActivityThresholds(cells.filter((cell) => !cell.isEmpty).map((cell) => cell.value));
  const monthsByLabel = new Map();
  cells.forEach((cell) => {
    const [year, month, day] = cell.date.split("-").map(Number);
    const label = formatMonthLabel(new Date(year, month - 1, day));
    const column = cell.column + 1;
    const current = monthsByLabel.get(label) || { label, start: column, end: column };
    current.start = Math.min(current.start, column);
    current.end = Math.max(current.end, column);
    monthsByLabel.set(label, current);
  });

  return {
    columnCount: Math.ceil(dayCount / rowCount),
    rowCount,
    dayCount,
    months: Array.from(monthsByLabel.values()).map((month) => ({
      label: month.label,
      start: month.start,
      span: Math.max(1, month.end - month.start + 1),
    })),
    cells: cells.map((cell) => ({
      ...cell,
      level: getTokenActivityLevel(cell.value, thresholds),
    })),
  };
}

function buildModelBreakdown(days) {
  const byModel = new Map();
  days.forEach((day) => {
    (day.byModel || []).forEach((model) => {
      const name = model.model || model.name || "Model";
      const current = byModel.get(name) || { name, total: 0, cost: 0 };
      current.total += Number(model.totalTokens || model.total || 0);
      current.cost += Number(model.estimatedCostUsd || model.cost || 0);
      byModel.set(name, current);
    });
  });
  const models = [...byModel.values()].sort((a, b) => b.total - a.total);
  const total = models.reduce((sum, model) => sum + model.total, 0) || 1;
  return models.map((model) => ({
    ...model,
    share: Math.round((model.total / total) * 100),
  }));
}

function buildTaskBreakdown(days) {
  const byTask = new Map();
  days.forEach((day) => {
    (day.byTask || []).forEach((task) => {
      const label = task.label || task.kind || "OpenClaw session";
      const model = task.model || "";
      const key = `${task.kind || ""}:${label}:${model}`;
      const current = byTask.get(key) || { label, model, kind: task.kind || "", total: 0, cost: 0, runs: 0, activeSeconds: 0 };
      current.total += Number(task.totalTokens || task.total || 0);
      current.cost += Number(task.estimatedCostUsd || task.cost || 0);
      current.runs += Number(task.runs || 0);
      current.activeSeconds += Number(task.activeSeconds || 0);
      byTask.set(key, current);
    });
  });
  return [...byTask.values()].sort((a, b) => b.total - a.total);
}

function buildSessionBreakdown(selectedDays) {
  const selectedDates = new Set(selectedDays.map((day) => day.date));
  const usage = getTokenLedgerData();
  const runs = Array.isArray(usage.recentRuns) ? usage.recentRuns : [];
  const sessions = runs
    .filter((run) => !selectedDates.size || selectedDates.has(run.date))
    .map((run) => ({
      label: run.label || run.kind || "Token session",
      model: run.model || run.openrouterModel || "",
      kind: run.kind || "",
      runId: run.runId || "",
      total: Number(run.totalTokens || run.total || 0),
      input: Number(run.inputTokens || run.input || 0),
      output: Number(run.outputTokens || run.output || 0),
      cacheRead: Number(run.cacheReadTokens || run.cacheRead || 0),
      cost: Number(run.estimatedCostUsd || run.cost || 0),
      timestamp: run.timestamp || run.date || "",
      runs: 1,
      activeSeconds: Number(run.activeSeconds || 0),
    }))
    .sort((a, b) => b.total - a.total);

  return sessions.length ? sessions : buildTaskBreakdown(selectedDays);
}

function sourceDisplayName(source) {
  const key = String(source.key || source.source || "").toLowerCase();
  if (key === "openclaw") return "OpenClaw";
  if (key === "codex-local" || key === "codex-windows" || key === "codex-win") return "Codex Windows";
  if (key === "codex-macos" || key === "codex-mac") return "Codex macOS";
  if (key === "codex-linux") return "Codex Linux";
  if (key === "codex-server") return "Codex server";
  return source.label || source.key || key || "Source";
}

function sourceTone(source) {
  const key = String(source.key || source.source || "").toLowerCase();
  if (key.includes("server")) return "green";
  if (key.includes("local") || key.includes("windows") || key.includes("mac")) return "purple";
  if (key.includes("openclaw")) return "orange";
  return "blue";
}

function usageFromSource(source) {
  return {
    total: Number(source.totalTokens || source.total || 0),
    cost: Number(source.estimatedCostUsd || source.cost || 0),
    runs: Number(source.runs || 0),
    activeSeconds: Number(source.activeSeconds || 0),
  };
}

function addSourceUsage(map, source, usage) {
  const key = source.key || source.source || source.label || "source";
  const current = map.get(key) || {
    key,
    label: sourceDisplayName({ ...source, key }),
    total: 0,
    cost: 0,
    runs: 0,
    activeSeconds: 0,
    tone: sourceTone({ ...source, key }),
  };
  current.total += Number(usage.total || 0);
  current.cost += Number(usage.cost || 0);
  current.runs += Number(usage.runs || 0);
  current.activeSeconds += Number(usage.activeSeconds || 0);
  map.set(key, current);
}

function buildSourceBreakdown(selectedDays = []) {
  const bySource = new Map();

  selectedDays.forEach((day) => {
    const detailedSources = Array.isArray(day.bySource) ? day.bySource : [];
    if (detailedSources.length) {
      detailedSources.forEach((source) => addSourceUsage(bySource, source, usageFromSource(source)));
      return;
    }

    const sourceKeys = Array.isArray(day.sources) ? day.sources.filter(Boolean) : [];
    if (sourceKeys.length === 1) {
      addSourceUsage(bySource, { key: sourceKeys[0] }, day);
    }
  });

  if (bySource.size) {
    return [...bySource.values()]
      .filter((source) => source.total > 0 || source.runs > 0 || source.cost > 0 || source.activeSeconds > 0)
      .sort((a, b) => b.total - a.total);
  }

  if (selectedDays.length) return [];

  const ledger = getTokenLedgerData();
  const sources = Array.isArray(ledger.sources) ? ledger.sources : [];
  return sources
    .map((source) => ({
      key: source.key || source.source || source.label || "source",
      label: sourceDisplayName(source),
      ...usageFromSource(source),
      tone: sourceTone(source),
    }))
    .filter((source) => source.total > 0 || source.runs > 0 || source.cost > 0 || source.activeSeconds > 0)
    .sort((a, b) => b.total - a.total);
}

function getTokenLedgerData() {
  return Array.isArray(tokenUsageData.days) && tokenUsageData.days.length ? tokenUsageData : openclawUsageData;
}

function sourceUpdatedAt(source, ledger) {
  return source.updatedAt || source.lastUpdatedAt || source.syncedAt || ledger.updatedAt || "";
}

function buildSourceUpdateItems(ledger) {
  const sources = Array.isArray(ledger.sources) ? ledger.sources : [];
  return sources
    .map((source) => ({
      key: source.key || source.source || source.label || "source",
      label: sourceDisplayName(source),
      updatedAt: sourceUpdatedAt(source, ledger),
      tone: sourceTone(source),
    }))
    .filter((source) => source.updatedAt)
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}

function getOpenclawTokenUsage() {
  const ledger = getTokenLedgerData();
  const rawDays = Array.isArray(ledger.days) ? ledger.days : [];
  if (!rawDays.length) return null;

  const days = rawDays.map(normalizeUsageDay).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const dayByDate = new Map(days.map((day) => [day.date, day]));
  const rangeDefs = [
    { key: "1d", label: "1d", count: 1 },
    { key: "7d", label: "7d", count: 7 },
    { key: "30d", label: "30d", count: 30 },
    { key: "all", label: "all", count: Infinity },
  ];
  const ranges = rangeDefs.map((range) => {
    const selected = Number.isFinite(range.count)
      ? recentLocalDateKeys(range.count).map((date) => dayByDate.get(date) || emptyUsageDay(date))
      : days;
    const summary = sumUsage(selected);
    return {
      key: range.key,
      label: range.label,
      ...summary,
      selectedDays: selected,
    };
  });

  const active = ranges.find((range) => range.key === activeTokenRange) || ranges[1] || ranges[0];
  const chartDays = recentLocalDateKeys(30).reverse().map((date) => dayByDate.get(date) || emptyUsageDay(date));
  return {
    updatedAt: ledger.updatedAt,
    ranges,
    models: buildModelBreakdown(active.selectedDays || []),
    sessions: buildSessionBreakdown(active.selectedDays || []).slice(0, 8),
    sources: buildSourceBreakdown(active.selectedDays || []),
    sourceUpdates: buildSourceUpdateItems(ledger),
    activity: buildTokenActivity(dayByDate, { dayCount: 90, rows: 3 }),
    daily: chartDays.map((day) => ({
      date: day.date,
      label: formatDateLabel(day.date),
      total: day.total,
      cost: day.cost,
    })),
    sourceSummary: "Token usage ledger",
  };
}

function getTokenUsage() {
  return getOpenclawTokenUsage() || {};
}

function shouldRenderRangeTabs(container, ranges) {
  const buttons = Array.from(container.querySelectorAll(".range-tab"));
  if (buttons.length !== ranges.length) return true;
  return buttons.some((button, index) => {
    const range = ranges[index] || {};
    return button.dataset.range !== String(range.key || "") || button.textContent !== String(range.label || "");
  });
}

function getLast30Group(key) {
  if (key === "mainlines") return last30Data.last30 || {};
  return last30Data[key] || {};
}

function getLast30Items(key) {
  const group = getLast30Group(key);
  if (key === "mainlines") return group.mainlines || group.items || [];
  return group.items || [];
}

function renderLast30Column(key, listSelector) {
  const itemLimit = key === "mainlines" ? 5 : 4;
  clearAndFill(qs(listSelector), createLast30Item, getLast30Items(key).slice(0, itemLimit));
}

function getOpenWikiTodos() {
  const tasks = Array.isArray(wikiTodoData.tasks) ? wikiTodoData.tasks : [];
  return tasks
    .filter((task) => !task.completed_at && !["done", "completed", "closed"].includes(String(task.status || "").toLowerCase()))
    .sort((a, b) => {
      const left = a.due_at || "9999-12-31";
      const right = b.due_at || "9999-12-31";
      return left.localeCompare(right);
    });
}

function getTodayWikiTodos(openTodos = getOpenWikiTodos()) {
  const todayKey = localDateKey();
  return openTodos.filter((task) => {
    const dueDate = String(task.due_at || "").slice(0, 10);
    return dueDate === todayKey;
  });
}

function renderTodayTodos(openTodos) {
  const todayTodos = getTodayWikiTodos(openTodos).slice(0, 5);
  const updatedAt = wikiTodoData.synced_at
    ? `\u540c\u6b65 ${wikiTodoData.synced_at}`
    : wikiTodoData.updated_at
      ? `\u66f4\u65b0 ${wikiTodoData.updated_at}`
      : wikiTodoData.source_file || "todo.json";

  setText("#today-todo-status", wikiTodoError ? copy.wikiTodoFailed : `${todayTodos.length} \u4e2a`);
  setText("#today-todo-updated", wikiTodoError || updatedAt);
  clearAndFill(qs("#today-todo-list"), createTodayTodoItem, todayTodos);

  if (!todayTodos.length && !wikiTodoError) {
    setText("#today-todo-list .empty-state", copy.todayTodoEmpty);
  }
}

function renderWikiTodos(openTodos = getOpenWikiTodos()) {
  const status = wikiTodoError ? copy.wikiTodoFailed : `${copy.wikiTodoReady} ${openTodos.length}`;
  const updatedAt = wikiTodoData.synced_at
    ? `同步 ${wikiTodoData.synced_at}`
    : wikiTodoData.updated_at
      ? `更新 ${wikiTodoData.updated_at}`
      : wikiTodoData.source_file || "todo.json";

  setText("#wiki-todo-status", status);
  setText("#wiki-todo-updated", wikiTodoError || updatedAt);
  clearAndFill(qs("#wiki-todo-list"), createWikiTodoItem, openTodos.slice(0, 4));

  if (!openTodos.length && !wikiTodoError) {
    setText("#wiki-todo-list .empty-state", copy.wikiTodoEmpty);
  }

  renderTodayTodos(openTodos);
}

function renderRicky() {
  const stats = Array.isArray(rickyData.stats) ? rickyData.stats : [];
  const places = Array.isArray(rickyData.places) ? rickyData.places : [];
  const records = Array.isArray(rickyData.records) ? rickyData.records : [];
  const pins = qs("#ricky-map-pins");

  renderTopbarDataStatus(
    "ricky",
    rickyData,
    rickyData.synced_at || rickyData.updated_at,
    "#ricky-updated",
    "#ricky-connection-status",
  );
  setText("#ricky-map-count", `${places.length} 个地点`);
  clearAndFill(qs("#ricky-stats"), createRickyStatItem, stats);

  renderRickyLeaflet(places);
  if (!pins) return;
  pins.replaceChildren();
  if (!places.length) {
    const empty = document.createElement("p");
    empty.className = "ricky-map-empty";
    empty.textContent = copy.rickyEmptyPlaces;
    pins.appendChild(empty);
    return;
  }

  places.forEach((place, index) => {
    const x = Math.max(0, Math.min(100, Number(place.x ?? place.mapX ?? 50)));
    const y = Math.max(0, Math.min(100, Number(place.y ?? place.mapY ?? 50)));
    const pin = document.createElement("span");
    pin.className = "ricky-pin";
    pin.tabIndex = 0;
    pin.title = [place.name || place.city || copy.item, place.note || ""].filter(Boolean).join(" - ");
    pin.style.left = `${x}%`;
    pin.style.top = `${y}%`;
    pin.style.setProperty("--pin-color", index % 3 === 1 ? "var(--accent-strong)" : index % 3 === 2 ? "var(--orange)" : "var(--pink)");
    pin.innerHTML = `
      <span class="ricky-pin-label"></span>
      <span class="ricky-pin-dot" aria-hidden="true"></span>
    `;
    pin.querySelector(".ricky-pin-label").textContent = place.name || place.city || copy.item;
    pins.appendChild(pin);
  });
}

function getLifeFoodSection() {
  const sections = Array.isArray(lifeFoodsData.sections) ? lifeFoodsData.sections : [];
  return sections.find((section) => section.id === "food-picker") || sections[0] || { items: [] };
}

function createLifeFoodOption(item, index) {
  const label = document.createElement("label");
  label.className = "life-food-option";
  const tone = lifeFoodTones[index % lifeFoodTones.length];
  label.dataset.tone = tone;
  label.innerHTML = `
    <input type="checkbox" data-life-food checked />
    <span></span>
  `;
  const input = label.querySelector("input");
  input.value = item.id || item.name || `food-${index + 1}`;
  input.dataset.name = item.name || copy.item;
  input.dataset.tone = tone;
  label.querySelector("span").textContent = item.name || copy.item;
  return label;
}

function getSelectedLifeFoods() {
  return qsa("[data-life-food]")
    .filter((input) => input.checked)
    .map((input) => ({ id: input.value, name: input.dataset.name || input.value, tone: input.dataset.tone || "cyan" }));
}

function shuffleItems(items) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const randomIndex = randomIndexBelow(index + 1);
    [next[index], next[randomIndex]] = [next[randomIndex], next[index]];
  }
  return next;
}

function randomIndexBelow(max) {
  if (window.crypto?.getRandomValues && max > 0) {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return values[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function setLifeResult(resultText, noteText = "") {
  const result = qs("#life-food-result");
  if (!result) return;
  result.querySelector(".life-result-text").textContent = resultText;
  result.querySelector(".life-result-label").textContent = noteText || "\u4eca\u665a\u5403";
}

function setLifeWheelPlaceholder(text) {
  const track = qs("#life-food-wheel-track");
  if (!track) return;
  track.style.setProperty("--life-wheel-count", "1");
  track.replaceChildren(createLifeWheelLane({ name: text, tone: "gray" }));
  track.style.transform = "translateY(0)";
}

function clearLifeWheelAnimations() {
  lifeWheelAnimations.forEach((handle) => {
    if (handle?.type === "raf") {
      cancelAnimationFrame(handle.id);
      return;
    }
    if (typeof handle === "number") {
      clearInterval(handle);
      return;
    }
    handle?.cancel?.();
  });
  lifeWheelAnimations = [];
}

function setLifePickingState(isPicking) {
  const result = qs("#life-food-result");
  const button = qs("#life-food-pick");
  result?.classList.toggle("is-picking", isPicking);
  result?.classList.remove("is-settled");
  if (button) {
    button.disabled = isPicking;
    button.dataset.state = isPicking ? "rolling" : "";
  }
}

function clampLifeFoodCount() {
  const selected = getSelectedLifeFoods();
  const countInput = qs("#life-food-count-input");
  if (!countInput) return Math.max(1, Math.min(1, selected.length || 1));
  const max = Math.max(selected.length, 1);
  const value = Math.min(Math.max(Number.parseInt(countInput.value || "1", 10) || 1, 1), max);
  countInput.max = String(max);
  countInput.value = String(value);
  return value;
}

function changeLifeFoodCount(delta) {
  const countInput = qs("#life-food-count-input");
  if (!countInput) return;
  countInput.value = String((Number.parseInt(countInput.value || "1", 10) || 1) + delta);
  clampLifeFoodCount();
}

function createLifeWheelItem(item) {
  const node = document.createElement("span");
  node.className = "life-wheel-item";
  node.dataset.tone = item.tone || "cyan";
  node.textContent = item.name;
  return node;
}

function createLifeWheelLane(item) {
  const lane = document.createElement("div");
  lane.className = "life-wheel-lane";
  const strip = document.createElement("div");
  strip.className = "life-wheel-strip";
  strip.appendChild(createLifeWheelItem(item));
  lane.appendChild(strip);
  return lane;
}

function setLifeWheelLaneItems(lane, items) {
  const strip = lane.querySelector(".life-wheel-strip") || document.createElement("div");
  strip.className = "life-wheel-strip";
  strip.style.transform = "translate3d(0, 0, 0)";
  strip.replaceChildren(...items.map((item) => createLifeWheelItem(item)));
  lane.replaceChildren(strip);
  return strip;
}

function randomLifeFood(items, avoidItem) {
  const pool = items.length > 1 && avoidItem ? items.filter((item) => item.id !== avoidItem.id) : items;
  return pool[randomIndexBelow(pool.length)] || items[0];
}

function createLifeWheelSequence(items, finalItem, length) {
  const sequence = [];
  let previousItem = finalItem;
  while (sequence.length < length - 1) {
    previousItem = randomLifeFood(items, previousItem);
    sequence.push(previousItem);
  }
  sequence.push(finalItem);
  return sequence;
}

function easeLifeWheel(progress) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  return 1 - ((1 - clamped) ** 4);
}

function animateLifeWheelStrip(strip, distance, duration) {
  return new Promise((resolve) => {
    const startedAt = performance.now();
    const handle = { type: "raf", id: 0 };
    const step = (now) => {
      const progress = (now - startedAt) / duration;
      const eased = easeLifeWheel(progress);
      strip.style.transform = `translate3d(0, ${-distance * eased}px, 0)`;
      if (progress < 1) {
        handle.id = requestAnimationFrame(step);
        return;
      }
      strip.style.transform = `translate3d(0, ${-distance}px, 0)`;
      lifeWheelAnimations = lifeWheelAnimations.filter((item) => item !== handle);
      resolve();
    };
    handle.id = requestAnimationFrame(step);
    lifeWheelAnimations.push(handle);
  });
}

function animateLifeWheel(items, finalItems) {
  const wheel = qs("#life-food-wheel");
  const track = qs("#life-food-wheel-track");
  if (!wheel || !track || !items.length || !finalItems.length) return Promise.resolve();

  clearLifeWheelAnimations();
  track.replaceChildren();
  track.style.transform = "translateY(0)";
  track.style.setProperty("--life-wheel-count", String(finalItems.length));
  const lanes = finalItems.map((item) => {
    const lane = createLifeWheelLane(randomLifeFood(items, item));
    track.appendChild(lane);
    return lane;
  });
  wheel.classList.add("is-rolling");

  const lanePromises = lanes.map((lane, laneIndex) => new Promise((resolve) => {
    const sequence = createLifeWheelSequence(items, finalItems[laneIndex], 14 + laneIndex * 3);
    const strip = setLifeWheelLaneItems(lane, sequence);
    const laneHeight = lane.getBoundingClientRect().height || 340;
    lane.style.setProperty("--life-wheel-lane-height", `${laneHeight}px`);
    strip.style.transform = "translate3d(0, 0, 0)";
    const distance = (sequence.length - 1) * laneHeight;
    animateLifeWheelStrip(strip, distance, 2400 + laneIndex * 360).then(() => {
      setLifeWheelLaneItems(lane, [finalItems[laneIndex]]);
      lane.classList.add("is-final");
      resolve();
    });
  }));

  return Promise.all(lanePromises).then(() => {
    wheel.classList.remove("is-rolling");
    lifeWheelAnimations = [];
  });
}

async function pickLifeFoods() {
  const selected = getSelectedLifeFoods();
  if (!selected.length) {
    setLifeResult(copy.lifePickEmpty, "\u7ed3\u679c");
    return;
  }
  const count = clampLifeFoodCount();
  const pickedItems = shuffleItems(selected).slice(0, count);
  const picked = pickedItems.map((item) => item.name);
  clearInterval(lifePickTimer);
  setLifePickingState(true);
  setLifeResult("\u8f6c\u8f6e\u542f\u52a8", "\u6b63\u5728\u6311");
  await animateLifeWheel(selected, pickedItems);
  setLifePickingState(false);
  setLifeResult(picked.join(" / "), `${count} / ${selected.length}`);
  qs("#life-food-result")?.classList.add("is-settled");
}

function renderLife() {
  const section = getLifeFoodSection();
  const items = Array.isArray(section.items) ? section.items : [];
  const options = qs("#life-food-options");
  const countInput = qs("#life-food-count-input");

  renderTopbarDataStatus(
    "life",
    lifeFoodsData,
    lifeFoodsData.synced_at || lifeFoodsData.updated_at,
    "#life-updated",
    "#life-connection-status",
  );
  setText("#life-food-count", `${items.length} \u4e2a\u5019\u9009`);
  if (countInput) {
    countInput.max = String(Math.max(items.length, 1));
    countInput.value = String(Math.min(Math.max(Number(section.defaultCount || 1), 1), Math.max(items.length, 1)));
  }
  if (!options) return;
  options.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = copy.lifeNoFoods;
    options.appendChild(empty);
    setLifeResult(copy.lifeNoFoods);
    setLifeWheelPlaceholder(copy.lifeNoFoods);
    return;
  }
  items.forEach((item, index) => options.appendChild(createLifeFoodOption(item, index)));
  setLifeResult(copy.lifePickFirst);
  setLifeWheelPlaceholder(copy.lifePickFirst);
}

function getMappableRickyPlaces(places) {
  return places
    .map((place) => ({
      ...place,
      lat: Number(place.lat),
      lng: Number(place.lng),
    }))
    .filter((place) => Number.isFinite(place.lat) && Number.isFinite(place.lng));
}

function createRickyPopup(place) {
  const note = place.note ? `<p>${escapeHtml(place.note)}</p>` : "";
  const meta = [place.region, place.country, place.date].filter(Boolean).join(" · ");
  return `
    <strong>${escapeHtml(place.name || place.city || copy.item)}</strong>
    <small>${escapeHtml(meta)}</small>
    ${note}
  `;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderRickyLeaflet(places) {
  const mapNode = qs("#ricky-real-map");
  const mapShell = qs(".ricky-map");
  const mappable = getMappableRickyPlaces(places);
  if (!mapNode || !mapShell) return;

  if (!window.L || !mappable.length) {
    mapShell.classList.remove("has-real-map");
    return;
  }

  mapShell.classList.add("has-real-map");

  if (!rickyMap) {
    rickyMap = window.L.map(mapNode, {
      zoomControl: true,
      scrollWheelZoom: false,
      worldCopyJump: true,
    });
    window.L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 18,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(rickyMap);
    rickyMarkerLayer = window.L.layerGroup().addTo(rickyMap);
  }

  rickyMarkerLayer.clearLayers();
  const bounds = [];
  mappable.forEach((place) => {
    const latLng = [place.lat, place.lng];
    bounds.push(latLng);
    window.L.marker(latLng, { icon: createRickyMapIcon(place) })
      .bindPopup(createRickyPopup(place), { maxWidth: 260 })
      .addTo(rickyMarkerLayer);
  });

  rickyMap.fitBounds(bounds, {
    padding: [16, 16],
    maxZoom: 3,
  });
  requestAnimationFrame(() => rickyMap.invalidateSize());
}

function createRickyMapIcon(place) {
  const isWaiting = place.dateStatus === "needs_confirmation";
  const color = isWaiting ? "#ff980f" : "#ff6fae";
  const label = escapeHtml(place.mapLabel || place.name || place.city || copy.item);
  return window.L.divIcon({
    className: "ricky-leaflet-marker",
    html: `<span style="--marker-color: ${color}"><strong>${label}</strong></span>`,
    iconSize: [48, 52],
    iconAnchor: [21, 44],
    popupAnchor: [0, -40],
  });
}

function getLocalDateKey() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getNiceStep(value) {
  const safeValue = Math.max(Number(value) || 0, Number.EPSILON);
  const magnitude = 10 ** Math.floor(Math.log10(safeValue));
  const normalized = safeValue / magnitude;
  const niceNormalized = normalized < 1.5 ? 1 : normalized < 3 ? 2 : normalized < 7 ? 5 : 10;
  return niceNormalized * magnitude;
}

function getChartScale(values, tickCount = 5) {
  const cleanValues = values.map((value) => Number(value)).filter(Number.isFinite);
  const rawMin = cleanValues.length ? Math.min(...cleanValues) : 0;
  const rawMax = Math.max(...cleanValues, 1);
  const spread = rawMax - rawMin;
  const useTightScale = rawMin > 0 && rawMax > 0 && spread / rawMax <= 0.25;
  const scaleMin = useTightScale ? rawMin - Math.max(spread * 0.1, rawMax * 0.005) : 0;
  const scaleMax = useTightScale ? rawMax + Math.max(spread * 0.1, rawMax * 0.005) : rawMax;
  let step = getNiceStep((scaleMax - scaleMin) / Math.max(tickCount - 1, 1));
  let min = 0;
  let max = step;
  let ticks = [];
  for (let attempt = 0; attempt < 4; attempt += 1) {
    min = useTightScale ? Math.max(0, Math.floor(scaleMin / step) * step) : 0;
    max = Math.max(step, Math.ceil(scaleMax / step) * step);
    ticks = [];
    for (let value = min; value <= max + step / 2; value += step) {
      ticks.push(value);
    }
    if (ticks.length <= tickCount + 1) break;
    step *= 2;
  }
  return { min, max, ticks };
}

function getIntegerChartScale(values) {
  const cleanValues = values.map((value) => Number(value)).filter(Number.isFinite);
  const rawMin = cleanValues.length ? Math.min(...cleanValues) : 0;
  const rawMax = Math.max(...cleanValues, 1);
  const min = Math.max(0, Math.floor(rawMin));
  const max = Math.max(min + 1, Math.ceil(rawMax));
  const ticks = Array.from({ length: max - min + 1 }, (_, index) => min + index);
  return { min, max, ticks };
}

function getChartRenderWidth(container) {
  const width = container?.clientWidth || 0;
  return Math.max(920, Math.floor(width));
}

function createLineChart(records, options) {
  const { key, unit, formatter, stroke } = options;
  const yFormatter = options.yFormatter || ((value) => `${Math.round(value)}${unit}`);
  const xFormatter = options.xFormatter || ((record) => formatDateShort(record.date));
  const width = options.width || Math.max(920, records.length * 46 + 96);
  const height = options.height || 340;
  const padding = { top: 28, right: 26, bottom: 64, left: 56, ...options.padding };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const values = records.map((record) => Number(record[key]) || 0);
  const yScale = options.integerYScale ? getIntegerChartScale(values) : getChartScale(values);
  const yRange = yScale.max - yScale.min || 1;
  const points = records.map((record, index) => {
    const x = records.length <= 1
      ? padding.left + chartWidth / 2
      : padding.left + (index / (records.length - 1)) * chartWidth;
    const y = padding.top + chartHeight - (((Number(record[key]) || 0) - yScale.min) / yRange) * chartHeight;
    return { record, value: Number(record[key]) || 0, x, y };
  });
  const linePath = points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(" ");
  const yTicks = yScale.ticks.map((value) => {
    const y = padding.top + chartHeight - ((value - yScale.min) / yRange) * chartHeight;
    return { value, y };
  });
  const labelInterval = Math.max(1, Number(options.labelInterval) || 5);
  const xLabelIndexes = new Set();
  records.forEach((_, index) => {
    if (index % labelInterval === 0) xLabelIndexes.add(index);
  });
  if (records.length > 0) {
    xLabelIndexes.add(records.length - 1);
  }

  if (!records.length) return `<p class="empty-state">${copy.noData}</p>`;

  return `
    <svg class="line-chart-svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="${options.interactive ? "group" : "img"}" aria-label="${escapeHtml(options.title)}">
      <line class="chart-axis" x1="${padding.left}" y1="${padding.top}" x2="${padding.left}" y2="${padding.top + chartHeight}" />
      <line class="chart-axis" x1="${padding.left}" y1="${padding.top + chartHeight}" x2="${padding.left + chartWidth}" y2="${padding.top + chartHeight}" />
      ${yTicks
        .map(
          (tick) => `
            <line class="chart-grid-line" x1="${padding.left}" y1="${tick.y.toFixed(1)}" x2="${padding.left + chartWidth}" y2="${tick.y.toFixed(1)}" />
            <text class="chart-y-label" x="${padding.left - 10}" y="${tick.y + 4}" text-anchor="end">${yFormatter(tick.value)}</text>
          `,
        )
        .join("")}
      <path class="chart-line" d="${linePath}" style="--chart-stroke: ${stroke}" />
      ${points
        .map(
          (point, index) => `
            <g class="chart-point-group">
              ${options.interactive ? `<rect x="${point.x - 22}" y="${padding.top - 16}" width="44" height="${chartHeight + 48}" fill="transparent" />` : ""}
              <circle class="chart-point" cx="${point.x.toFixed(1)}" cy="${point.y.toFixed(1)}" r="4">
                <title>${escapeHtml(xFormatter(point.record))}: ${escapeHtml(formatter(point.value))}</title>
              </circle>
              <text class="chart-value-label" x="${point.x.toFixed(1)}" y="${Math.max(12, point.y - 9).toFixed(1)}" text-anchor="middle">${escapeHtml(formatter(point.value))}</text>
              ${
                xLabelIndexes.has(index)
                  ? `<text class="chart-x-label" x="${point.x.toFixed(1)}" y="${padding.top + chartHeight + 24}" text-anchor="middle">${escapeHtml(xFormatter(point.record))}</text>`
                  : ""
              }
            </g>
          `,
        )
        .join("")}
    </svg>
  `;
}

function normalizeTaskTitle(value) {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function getHomeWorkItems() {
  const mainlines = projectStatusData.mainlines || [];
  const rawActions = projectStatusData.actions || [];
  const mainlineTitles = new Set(mainlines.map((item) => normalizeTaskTitle(item.title)).filter(Boolean));
  const actions = rawActions.filter((item) => !mainlineTitles.has(normalizeTaskTitle(item.title)));
  return { mainlines, actions, freshness: getProjectStatusFreshness() };
}

function getProjectStatusFreshness(now = new Date()) {
  const generatedAt = parseLocalDateTime(projectStatusData.generatedAt);
  const staleAfterHours = Number(projectStatusData.staleAfterHours || 168);
  const ageHours = generatedAt ? (now.getTime() - generatedAt.getTime()) / (60 * 60 * 1000) : Infinity;
  const hasItems = Boolean((projectStatusData.mainlines || []).length || (projectStatusData.actions || []).length);
  const stale = !hasItems || !Number.isFinite(ageHours) || ageHours > staleAfterHours;
  return {
    stale,
    ageHours,
    label: stale ? "\u5f85\u5237\u65b0" : "\u8def\u7ebf\u56fe\u5df2\u540c\u6b65",
    detail: projectStatusData.sourceUpdatedAt
      ? `ROADMAP ${formatSourceUpdatedAt(projectStatusData.sourceUpdatedAt)}`
      : "\u7b49\u5f85 ROADMAP \u540c\u6b65",
  };
}

function renderProjectStatusFreshness(freshness) {
  const node = qs("#project-status-freshness");
  if (!node) return;
  node.textContent = freshness.label;
  node.dataset.state = freshness.stale ? "stale" : "fresh";
  node.title = freshness.detail;
  qs("#actions")?.setAttribute("data-health", freshness.stale ? "unknown" : "ok");
}

function setSummaryLiveTone(selector, tone) {
  const element = qs(selector);
  if (element) element.dataset.tone = tone;
}

function getTodayOverride(today = dashboardData.today || {}) {
  if (!isTodayDateTime(today.updatedAt)) return null;
  if (!today.modeLabel && !today.summary && !today.focus && !today.energy) return null;
  return today;
}

function isAutomationConcern(status = "") {
  const text = String(status).toLowerCase();
  return ["failure", "failed", "fail", "error", "check"].some((key) => text.includes(key))
    || ["异常", "失败", "错误", "不可用", "待检查"].some((key) => text.includes(key));
}

function makeTodaySource(state, label, detail) {
  return { state, label, detail };
}

function deriveTodayStatus({ mainlines, actions, todayTodos, token1d, token7d, automation, phase }) {
  const today = dashboardData.today || {};
  const override = getTodayOverride(today);
  const tokenToday = Number(token1d.total || 0);
  const tokenWeek = Number(token7d.total || 0);
  const automationStatus = automation.status || copy.waiting;
  const topTodo = todayTodos[0];
  const topAction = actions[0];
  const topMainline = mainlines[0];
  const primaryWork = topAction || topMainline;
  const phaseLabel = phase?.label || "\u4eca\u65e5";
  const isEvening = ["\u6df1\u591c", "\u665a\u95f4", "\u591c\u95f4"].some((key) => phaseLabel.includes(key));

  if (override) {
    const focus = override.focus || primaryWork?.title || topTodo?.title || "--";
    return {
      mode: override.modeLabel || "\u4eca\u65e5\u786e\u8ba4",
      summary: override.summary || (focus !== "--" ? `\u4eca\u5929\u4f18\u5148\u63a8\u8fdb\uff1a${focus}\u3002` : "\u4eca\u5929\u72b6\u6001\u5df2\u624b\u52a8\u786e\u8ba4\u3002"),
      rhythm: override.energy ? `\u4eba\u5de5 ${override.energy}` : "\u4eba\u5de5\u786e\u8ba4",
      focus,
      source: makeTodaySource("fresh", "\u4eca\u65e5\u786e\u8ba4", `${copy.updatedAtShort} ${override.updatedAt}`),
    };
  }

  if (isAutomationConcern(automationStatus)) {
    return {
      mode: "\u5de1\u68c0\u6a21\u5f0f",
      summary: `\u7cfb\u7edf\u81ea\u52a8\u5316\u663e\u793a\u201c${automationStatus}\u201d\uff0c\u5148\u770b\u4e91\u670d\u52a1\u548c\u540c\u6b65\u65e5\u5fd7\u3002`,
      rhythm: "\u9700\u8981\u68c0\u67e5",
      focus: "\u68c0\u67e5\u81ea\u52a8\u5316",
      source: makeTodaySource("danger", "\u81ea\u52a8\u5de1\u68c0", automation.lastRun || automation.summary || copy.sync),
    };
  }

  if (todayTodos.length) {
    return {
      mode: "\u6267\u884c\u6a21\u5f0f",
      summary: `\u4eca\u5929\u6709 ${todayTodos.length} \u4e2a\u660e\u786e\u5f85\u529e\uff0c\u4f18\u5148\u5904\u7406\uff1a${topTodo.title}\u3002`,
      rhythm: todayTodos.length > 1 ? "\u5f85\u529e\u96c6\u4e2d" : "\u5f85\u529e\u660e\u786e",
      focus: topTodo.title,
      source: makeTodaySource("attention", "\u81ea\u52a8\u751f\u6210", "\u57fa\u4e8e\u4eca\u65e5 TODO"),
    };
  }

  if (isEvening) {
    const focus = primaryWork?.title || (tokenToday > 0 ? "\u6c89\u6dc0 AI \u534f\u4f5c" : "\u7ed9\u660e\u5929\u7559\u5165\u53e3");
    return {
      mode: "\u590d\u76d8\u6a21\u5f0f",
      summary: primaryWork
        ? `\u665a\u4e0a\u9002\u5408\u6536\u675f\uff1a\u8bb0\u5f55\u201c${focus}\u201d\u7684\u8fdb\u5c55\uff0c\u5e76\u7ed9\u660e\u5929\u7559\u5165\u53e3\u3002`
        : "\u665a\u4e0a\u9002\u5408\u8f7b\u91cf\u590d\u76d8\uff0c\u628a\u4eca\u5929\u7684\u5224\u65ad\u6536\u675f\u6210\u8bb0\u5f55\u3002",
      rhythm: "\u665a\u95f4\u6536\u675f",
      focus,
      source: makeTodaySource("auto", "\u81ea\u52a8\u751f\u6210", "\u57fa\u4e8e\u5f53\u524d\u65f6\u6bb5"),
    };
  }

  if (actions.length) {
    return {
      mode: "\u63a8\u8fdb\u6a21\u5f0f",
      summary: `\u4eca\u5929\u6ca1\u6709\u660e\u786e\u65e5\u671f TODO\uff0c\u5efa\u8bae\u63a8\u8fdb ROADMAP\uff1a${topAction.title}\u3002`,
      rhythm: "\u8def\u7ebf\u63a8\u8fdb",
      focus: topAction.title,
      source: makeTodaySource("attention", "\u81ea\u52a8\u751f\u6210", "\u57fa\u4e8e ROADMAP"),
    };
  }

  if (mainlines.length) {
    return {
      mode: "\u4e3b\u7ebf\u6a21\u5f0f",
      summary: `\u5f53\u524d\u4e3b\u7ebf\u662f\u201c${topMainline.title}\u201d\uff0c\u4eca\u5929\u53ef\u4ee5\u5148\u4fdd\u6301\u4e00\u4e2a\u63a8\u8fdb\u53e3\u3002`,
      rhythm: "\u4e3b\u7ebf\u5c31\u4f4d",
      focus: topMainline.title,
      source: makeTodaySource("auto", "\u81ea\u52a8\u751f\u6210", "\u57fa\u4e8e ROADMAP"),
    };
  }

  if (tokenToday > 0 || tokenWeek > 0) {
    return {
      mode: "\u63a2\u7d22\u6a21\u5f0f",
      summary: tokenToday > 0
        ? `\u4eca\u5929\u5df2\u6709 ${formatToken(tokenToday)} Token \u6d3b\u8dc3\uff0c\u9002\u5408\u628a\u63a2\u7d22\u7ed3\u679c\u6c89\u6dc0\u6210\u5f85\u529e\u6216\u8bb0\u5f55\u3002`
        : `\u8fd1 7 \u5929\u6709 ${formatToken(tokenWeek)} Token \u6d3b\u8dc3\uff0c\u4eca\u5929\u53ef\u4ee5\u4ece\u5df2\u6709\u63a2\u7d22\u91cc\u63d0\u4e00\u4e2a\u5165\u53e3\u3002`,
      rhythm: tokenToday > 0 ? "AI \u534f\u4f5c\u6d3b\u8dc3" : "\u8f7b\u91cf\u63a2\u7d22",
      focus: "\u6c89\u6dc0\u63a2\u7d22\u7ed3\u8bba",
      source: makeTodaySource("auto", "\u81ea\u52a8\u751f\u6210", "\u57fa\u4e8e Token \u6d3b\u8dc3"),
    };
  }

  return {
    mode: "\u5f85\u786e\u8ba4",
    summary: "\u4eca\u5929\u8fd8\u6ca1\u6709\u660e\u786e\u5f85\u529e\u6216\u4e3b\u7ebf\u4fe1\u53f7\uff0c\u53ef\u4ee5\u5148\u7ed9 personal-wiki \u6216 ROADMAP \u7559\u4e00\u4e2a\u5165\u53e3\u3002",
    rhythm: phaseLabel,
    focus: "\u7b49\u5f85\u4eca\u65e5\u5165\u53e3",
    source: makeTodaySource("missing", "\u7b49\u5f85\u4fe1\u53f7", "\u6682\u65e0\u4eca\u65e5 TODO / ROADMAP / Token"),
  };
}

function renderTodayStatus(mainlines, actions, todayTodos, token1d, token7d, automation) {
  const tokenToday = Number(token1d.total || 0);
  const tokenWeek = Number(token7d.total || 0);
  const automationStatus = automation.status || copy.waiting;
  const topMainline = mainlines[0]?.title || actions[0]?.title || "--";
  const phase = updateTodayPhase();
  const status = deriveTodayStatus({ mainlines, actions, todayTodos, token1d, token7d, automation, phase });

  setText("#today-mode", status.mode);
  setText("#daily-brief", status.summary || dashboardData.brief || copy.waitBrief);
  setText("#today-energy", `${copy.energy} ${status.rhythm || "--"}`);
  setText("#today-focus", `${copy.focus} ${status.focus || "--"}`);
  updateTodaySource(status.source);

  setText(
    "#today-action-signal",
    todayTodos.length
      ? `${todayTodos.length} \u4e2a\u4eca\u65e5\u5f85\u529e`
      : actions.length ? `${actions.length} \u4e2a\u5f85\u63a8\u8fdb` : mainlines.length ? "\u4e3b\u7ebf\u5df2\u5c31\u4f4d" : "\u7b49\u5f85\u8def\u7ebf\u56fe",
  );
  setText(
    "#today-action-note",
    todayTodos[0]?.title || (topMainline && topMainline !== "--" ? `\u4e3b\u7ebf ${topMainline}` : "\u7b49\u5f85 ROADMAP \u5199\u5165"),
  );
  setSummaryLiveTone("#today-action-row", todayTodos.length || actions.length ? "orange" : "blue");

  if (tokenToday > 0) {
    setText("#today-token-signal", `\u4eca\u65e5 ${formatToken(tokenToday)}`);
    setText("#today-token-note", tokenWeek > 0 ? `7\u5929 ${formatToken(tokenWeek)}` : "\u7b49\u5f85\u603b\u8d26");
  } else if (tokenWeek > 0) {
    setText("#today-token-signal", `7\u5929 ${formatToken(tokenWeek)}`);
    setText("#today-token-note", "\u4eca\u65e5\u6682\u65e0\u65b0\u589e");
  } else {
    setText("#today-token-signal", "\u7b49\u5f85\u603b\u8d26");
    setText("#today-token-note", "Token \u6570\u636e\u540c\u6b65\u540e\u66f4\u65b0");
  }

  setText("#today-automation-signal", automationStatus);
  setText("#today-automation-note", automation.lastRun || automation.summary || copy.sync);
  setSummaryLiveTone("#today-automation-row", getTone(automationStatus));
}

const BALLET_COURSE_TYPE_LABELS = {
  ballet: "芭蕾",
  soft_open: "软开",
  flexibility: "软开",
  conditioning: "肌肉素质",
  muscle: "肌肉素质",
  technique: "技术技巧",
  other: "其他",
};

const BALLET_LEVEL_LABELS = {
  l1: "L1",
  "l1.5": "L1.5",
  l15: "L1.5",
  l2: "L2",
  l3: "L3",
  l4: "L4",
  l5: "L5",
  none: "无级别",
  no_level: "无级别",
  unknown: "无级别",
};

const BALLET_NO_LEVEL_KEYS = new Set(["", "none", "no_level", "unknown"]);

// Course path follows:
// personal-wiki/raw/relationship-ricky/docs/2026-07-20-lijun-ballet-course-guide.md
// Growth levels are MaxNow class-count milestones, not technical assessments.
const BALLET_PROMOTION_RULES = {
  L1: { next: "L1.5", regular: 8, intermittent: 15 },
  "L1.5": { next: "L2", regular: 15, intermittent: 25 },
  L2: { next: "L3", regular: 20, intermittent: 30 },
  L3: { next: "L4", regular: 30, intermittent: 40 },
  L4: { next: "L5", regular: 30, intermittent: 40 },
  L5: { next: null, regular: 30, intermittent: 40 },
};

const BALLET_LEVEL_ORDER = ["L1", "L1.5", "L2", "L3", "L4", "L5"];

const BALLET_GROWTH_LEVELS = [
  { level: 1, threshold: 0 },
  { level: 2, threshold: 10 },
  { level: 3, threshold: 25 },
  { level: 4, threshold: 45 },
  { level: 5, threshold: 70 },
  { level: 6, threshold: 95 },
  { level: 7, threshold: 120 },
  { level: 8, threshold: 145 },
  { level: 9, threshold: 170 },
  { level: 10, threshold: 200 },
];

function balletNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function balletMinutes(item = {}) {
  const minutes = item.minutes ?? item.durationMinutes ?? item.totalMinutes;
  return Number.isFinite(Number(minutes)) ? Math.max(0, Number(minutes)) : null;
}

function formatBalletHours(minutes) {
  if (!Number.isFinite(Number(minutes))) return "--";
  const hours = Math.max(0, Number(minutes)) / 60;
  return String(Number(hours.toFixed(hours >= 100 ? 0 : hours >= 10 ? 1 : 2)));
}

const BALLET_SESSION_STATES = {
  running: {
    label: "正常运行",
    tone: "success",
    message: "最近一次只读检查正常；这不代表 PHPSESSID 已实现自动续期。",
  },
  complete: {
    label: "实验完成",
    tone: "success",
    message: "持续活动寿命实验已结束，时长冻结在最后一次验证成功。",
  },
  auth_required: {
    label: "需要重新登录",
    tone: "auth",
    message: "会话授权已失效；请在电脑微信重新登录后刷新服务器凭据。",
  },
  delayed: {
    label: "检查延迟",
    tone: "stale",
    message: "最近一次自动检查未按计划完成；已确认有效时长保持不变。",
  },
  interrupted: {
    label: "实验中断",
    tone: "error",
    message: "只读探针已停止；已确认有效时长保持不变。",
  },
  unknown: {
    label: "等待状态",
    tone: "waiting",
    message: "等待服务器写入脱敏实验状态。",
  },
};

const BALLET_SESSION_ERROR_LABELS = {
  auth_required: "需要重新登录微信并刷新服务器凭据。",
  identity_expired: "会话身份已失效。",
  network_error: "最近一次检查遇到网络异常。",
  http_error: "最近一次检查返回异常 HTTP 状态。",
  unknown_response: "最近一次响应无法安全判断登录状态。",
  probe_delayed: "只读检查已超过预期时间，当前登录状态待确认。",
  probe_interrupted: "自动检查服务已停止，当前登录状态待确认。",
  probe_inconclusive: "连续检查无法确认登录状态，实验已安全停止。",
  source_config_mismatch: "实验配置与日志中的检查间隔不一致。",
  source_log_invalid: "实验状态日志暂时无法完整解析。",
  invalid_completion: "实验完成标记尚未通过完整性校验。",
  status_unknown: "暂时无法确认当前会话状态。",
  stopped_consecutive_unknown: "连续多次无法判断状态，探针已安全停止。",
  service_inactive: "只读探针当前未运行。",
};

function parseBalletSessionTimestamp(value) {
  const text = String(value || "").trim();
  if (!text) return null;
  const absolute = new Date(text);
  if (!Number.isNaN(absolute.getTime())) return absolute;
  return parseLocalDateTime(text);
}

function formatBalletSessionTimestamp(value) {
  const date = parseBalletSessionTimestamp(value);
  if (!date) return "--";
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      })
        .formatToParts(date)
        .filter((item) => item.type !== "literal")
        .map((item) => [item.type, item.value]),
    );
    return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
  } catch (error) {
    return normalizeSourceUpdatedAt(value) || "--";
  }
}

function getBalletVerifiedAliveSeconds(data = balletSessionData) {
  const explicit = data?.verifiedAliveSeconds;
  if (explicit !== null && explicit !== undefined && explicit !== "") {
    const seconds = Number(explicit);
    if (Number.isFinite(seconds) && seconds >= 0) return Math.floor(seconds);
  }
  const startedAt = parseBalletSessionTimestamp(data?.experimentStartedAt);
  const authenticatedAt = parseBalletSessionTimestamp(data?.lastAuthenticatedAt);
  if (!startedAt || !authenticatedAt || authenticatedAt < startedAt) return null;
  return Math.floor((authenticatedAt.getTime() - startedAt.getTime()) / 1000);
}

function formatBalletVerifiedDuration(seconds) {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) < 0) return "--";
  const totalMinutes = Math.floor(Number(seconds) / 60);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  return `${days}天 ${hours}小时 ${minutes}分`;
}

function isBalletSessionPublisherStale(data = balletSessionData, now = new Date()) {
  const updatedAt = parseBalletSessionTimestamp(data?.updatedAt);
  return !updatedAt || now.getTime() - updatedAt.getTime() > BALLET_SESSION_PUBLISH_STALE_MS;
}

function getBalletSessionState(now = new Date()) {
  const key = String(balletSessionData?.status || "unknown").trim().toLowerCase();
  if (key === "running" && isBalletSessionPublisherStale(balletSessionData, now)) {
    return {
      key: "delayed",
      ...BALLET_SESSION_STATES.delayed,
      message: "实验状态缓存已超过 15 分钟未更新；已确认有效时长保持不变。",
    };
  }
  return { key, ...(BALLET_SESSION_STATES[key] || BALLET_SESSION_STATES.unknown) };
}

function getBalletSessionErrorLabel() {
  const error = balletSessionData?.lastError;
  const rawCode = typeof error === "string" ? error : error?.code;
  const code = String(rawCode || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 48);
  if (!code) return "";
  return BALLET_SESSION_ERROR_LABELS[code] || "最近错误的详细信息已安全隐藏。";
}

function getBalletSessionResultLabel() {
  const result = balletSessionData?.lastResult;
  if (!result || typeof result !== "object") return "最近结果：待观察";
  const status = Number(result.httpStatus);
  const loginState = String(result.loginState || "").trim().toLowerCase();
  const loginLabels = {
    authenticated: "已登录",
    expired: "登录失效",
    identity_expired: "登录失效",
    unauthenticated: "未登录",
    network_error: "网络异常",
    redirect: "发生跳转",
    unknown: "待确认",
  };
  const parts = [
    Number.isInteger(status) && status >= 100 && status <= 599 ? `HTTP ${status}` : "",
    loginLabels[loginState] || "",
    result.networkError === true ? "网络异常" : "",
  ].filter(Boolean);
  return parts.length ? `最近结果：${parts.join(" · ")}` : "最近结果：待观察";
}

function formatBalletSessionCountdown(milliseconds) {
  const totalMinutes = Math.max(1, Math.ceil(milliseconds / 60000));
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;
  if (days) return `${days}天 ${hours}小时`;
  if (hours) return `${hours}小时 ${minutes}分`;
  return `${minutes}分`;
}

function renderBalletSessionCountdown(now = new Date()) {
  const target = parseBalletSessionTimestamp(balletSessionData?.nextProbeAt);
  if (!target) {
    setText("#ballet-session-next-probe", "--");
    return;
  }
  const scheduled = formatBalletSessionTimestamp(balletSessionData.nextProbeAt);
  const state = getBalletSessionState(now);
  if (!["running", "delayed"].includes(state.key)) {
    setText("#ballet-session-next-probe", scheduled);
    return;
  }
  const remaining = target.getTime() - now.getTime();
  setText(
    "#ballet-session-next-probe",
    remaining > 0
      ? `${scheduled} · ${formatBalletSessionCountdown(remaining)}后`
      : `${scheduled} · 等待本轮结果`,
  );
}

function renderBalletSessionExperiment(now = new Date()) {
  const state = getBalletSessionState(now);
  const status = qs("#ballet-session-status");
  const card = status?.closest(".ballet-session-card");
  setText("#ballet-session-status", state.label);
  if (status) status.dataset.state = state.tone;
  if (card) card.dataset.state = state.key;

  setText(
    "#ballet-session-duration",
    formatBalletVerifiedDuration(getBalletVerifiedAliveSeconds()),
  );
  setText(
    "#ballet-session-started",
    formatBalletSessionTimestamp(balletSessionData?.experimentStartedAt),
  );
  setText(
    "#ballet-session-last-probe",
    formatBalletSessionTimestamp(balletSessionData?.lastProbeAt),
  );
  const interval = Number(balletSessionData?.refreshIntervalMinutes);
  setText(
    "#ballet-session-interval",
    Number.isFinite(interval) && interval > 0 ? `每 ${interval} 分钟` : "--",
  );
  const nextRunPlan = qs("#ballet-session-next-plan");
  const showNextRunPlan =
    ["auth_required", "interrupted", "complete"].includes(state.key) &&
    interval !== BALLET_SESSION_NEXT_RUN_INTERVAL_MINUTES;
  setText(
    "#ballet-session-next-plan",
    `新凭据后计划每 ${BALLET_SESSION_NEXT_RUN_INTERVAL_MINUTES} 分钟`,
  );
  if (nextRunPlan) nextRunPlan.hidden = !showNextRunPlan;
  renderBalletSessionCountdown(now);

  const errorLabel = getBalletSessionErrorLabel();
  setText(
    "#ballet-session-note",
    [state.message, errorLabel].filter(Boolean).join(" "),
  );
  setText(
    "#ballet-session-phase",
    `阶段起始 ${formatBalletSessionTimestamp(balletSessionData?.phaseStartedAt)}`,
  );
  const phaseSamples = Math.max(0, Math.floor(balletNumber(balletSessionData?.phaseSamples)));
  const totalSamples = Math.max(0, Math.floor(balletNumber(balletSessionData?.totalSamples)));
  setText("#ballet-session-samples", `本阶段 ${phaseSamples} 次 · 累计 ${totalSamples} 次`);
  const sessionChanged =
    typeof balletSessionData?.sessionChangedObserved === "boolean"
      ? `各阶段进程内会话变化：${balletSessionData.sessionChangedObserved ? "已观察到" : "未观察到"}`
      : "各阶段进程内会话变化：待观察";
  const setCookie =
    typeof balletSessionData?.setCookieObserved === "boolean"
      ? `Set-Cookie：${balletSessionData.setCookieObserved ? "已观察到" : "未观察到"}`
      : "Set-Cookie：待观察";
  setText(
    "#ballet-session-observations",
    `${getBalletSessionResultLabel()} · ${sessionChanged} · ${setCookie}`,
  );
}

const BALLET_BOOKING_FAST_STATUS = {
  waiting: { label: "等待首次执行", tone: "waiting" },
  success: { label: "运行正常", tone: "success" },
  partial: { label: "部分完成", tone: "stale" },
  completed_unverified: { label: "已提交，待核验", tone: "stale" },
  stopped: { label: "已安全停止", tone: "error" },
  auth_required: { label: "登录已失效", tone: "error" },
  outside_window: { label: "未到抢课时间", tone: "waiting" },
  configuration_error: { label: "配置异常", tone: "error" },
  source_changed: { label: "页面结构变化", tone: "error" },
  unknown_result: { label: "结果待确认", tone: "error" },
};

const BALLET_BOOKING_RECORD_STATUS = {
  booked: "已抢到",
  already_booked: "已预约",
  waitlisted: "已排队",
  already_waitlisted: "已在排队",
  ready: "可预约",
  ready_waitlist: "可排队",
  not_available: "不可预约",
  course_not_unique: "未找到唯一课程",
  card_not_open: "课程卡未开放",
  card_selection_required: "需选择课程卡",
  activation_required: "需要激活课程卡",
  activation_limit: "本次激活额度已用",
  activation_unavailable: "需由机构激活",
  activation_unknown: "激活结果待确认",
  no_eligible_card: "无可用课程卡",
  rules_blocked: "规则未通过",
  full: "已满",
  stopped: "已停止预约",
  notopen: "尚未开放",
  unknown_result: "结果待确认",
  source_changed: "页面结构变化",
  auth_required: "登录已失效",
  not_attempted: "未继续",
};

function createBalletBookingFastTarget(target = {}, result = null) {
  const article = document.createElement("article");
  article.className = "ballet-booking-fast-target";
  if (result?.status) article.dataset.state = result.status;

  const time = document.createElement("time");
  const shortDate = String(target.date || "").slice(5).replace("-", "/");
  const timeRange = target.endTime
    ? `${target.startTime || "--"}–${target.endTime}`
    : target.startTime || "全天";
  time.textContent = [target.weekday, shortDate, timeRange]
    .filter(Boolean)
    .join(" · ");

  const main = document.createElement("div");
  const title = document.createElement("strong");
  title.textContent = target.course || "未命名课程";
  const meta = document.createElement("small");
  meta.textContent = [target.teacher, target.venue].filter(Boolean).join(" · ");
  main.append(title, meta);

  const status = document.createElement("span");
  status.className = "status-pill";
  status.textContent = result
    ? BALLET_BOOKING_RECORD_STATUS[result.status] || "状态待确认"
    : "计划中";
  if (result && Number(result.attempts) > 1) {
    status.textContent += ` · ${Number(result.attempts) - 1} 次重试`;
  }
  if (result && Number.isInteger(result.waitlistPosition) && result.waitlistPosition > 0) {
    status.textContent += ` · 第 ${result.waitlistPosition} 位`;
  }
  article.append(time, main, status);
  return article;
}

function createBalletBookingEmpty(message) {
  const paragraph = document.createElement("p");
  paragraph.className = "ballet-booking-empty";
  paragraph.textContent = message;
  return paragraph;
}

const BALLET_BOOKING_WEEKDAY_ORDER = {
  周一: 1,
  周二: 2,
  周三: 3,
  周四: 4,
  周五: 5,
  周六: 6,
  周日: 7,
};

function balletBookingTargetTone(target = {}) {
  const course = String(target.course || target.courseName || target.name || "")
    .replace(/\s+/g, "")
    .toLowerCase();
  if (course.includes("l1")) return "l1";
  if (course.includes("软开")) return "soft-open";
  return "other";
}

function balletBookingMiniStatusText(result = {}) {
  let label = BALLET_BOOKING_RECORD_STATUS[result.status] || "状态待确认";
  if (Number(result.attempts) > 1) label += ` · 重试 ${Number(result.attempts) - 1}`;
  if (Number.isInteger(result.waitlistPosition) && result.waitlistPosition > 0) {
    label += ` · 第 ${result.waitlistPosition} 位`;
  }
  return label;
}

function createBalletBookingMiniTimetable(targets = [], options = {}) {
  const mode = options.mode === "results" ? "results" : "targets";
  const timetable = document.createElement("div");
  timetable.className = `ballet-booking-mini-timetable is-${mode}`;
  timetable.setAttribute("role", "table");
  timetable.setAttribute(
    "aria-label",
    mode === "results" ? "本次抢课结果微型课表" : "每周自动抢课微型课表",
  );

  const grid = document.createElement("div");
  grid.className = "ballet-booking-mini-grid";
  grid.setAttribute("role", "row");
  const groups = new Map();
  targets.forEach((target) => {
    const key = `${target.weekday || ""}|${target.date || ""}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(target);
  });
  const sortedGroups = [...groups.values()].sort((left, right) => {
    if (mode === "results") {
      const dateDiff = String(left[0]?.date || "").localeCompare(String(right[0]?.date || ""));
      if (dateDiff) return dateDiff;
    }
    const weekdayDiff = (BALLET_BOOKING_WEEKDAY_ORDER[left[0]?.weekday] || 99)
      - (BALLET_BOOKING_WEEKDAY_ORDER[right[0]?.weekday] || 99);
    return weekdayDiff || String(left[0]?.date || "").localeCompare(String(right[0]?.date || ""));
  });
  timetable.classList.add(`has-${Math.min(sortedGroups.length, 6)}-days`);

  sortedGroups.forEach((dayTargets) => {
    const firstTarget = dayTargets[0] || {};
    const day = document.createElement("section");
    day.className = "ballet-booking-mini-day";
    day.dataset.priority = mode === "targets" && firstTarget.weekday === "周一" ? "first" : "standard";
    day.setAttribute("role", "cell");

    const header = document.createElement("header");
    const heading = document.createElement("div");
    const weekday = document.createElement("strong");
    weekday.textContent = firstTarget.weekday || "未定";
    const date = document.createElement("time");
    date.dateTime = firstTarget.date || "";
    date.textContent = String(firstTarget.date || "").slice(5).replace("-", "/");
    heading.append(weekday, date);
    header.appendChild(heading);
    if (mode === "targets" && firstTarget.weekday === "周一") {
      const priority = document.createElement("span");
      priority.className = "ballet-booking-mini-priority";
      priority.textContent = "周一优先";
      header.appendChild(priority);
    }

    const courses = document.createElement("div");
    courses.className = "ballet-booking-mini-courses";
    dayTargets
      .slice()
      .sort((left, right) => {
        if (mode === "results") {
          return String(left.startTime || "").localeCompare(String(right.startTime || ""));
        }
        const toneOrder = { l1: 0, "soft-open": 1, other: 2 };
        return toneOrder[balletBookingTargetTone(left)] - toneOrder[balletBookingTargetTone(right)];
      })
      .forEach((target) => {
        const course = document.createElement("article");
        course.className = "ballet-booking-mini-course";
        course.dataset.course = balletBookingTargetTone(target);
        const title = document.createElement("strong");
        title.textContent = target.course || "未命名课程";
        const time = document.createElement("span");
        time.textContent = target.endTime
          ? `${target.startTime || "--"}–${target.endTime}`
          : target.startTime || "全天";
        course.append(title, time);
        if (mode === "results") {
          course.dataset.state = target.status || "unknown_result";
          const status = document.createElement("small");
          status.className = "ballet-booking-mini-status";
          status.textContent = balletBookingMiniStatusText(target);
          course.appendChild(status);
        } else {
          const order = document.createElement("small");
          order.className = "ballet-booking-mini-order";
          order.textContent = `优先 ${String(targets.indexOf(target) + 1).padStart(2, "0")}`;
          course.appendChild(order);
        }
        courses.appendChild(course);
      });

    day.append(header, courses);
    grid.appendChild(day);
  });

  timetable.appendChild(grid);
  if (mode === "targets") {
    const legend = document.createElement("div");
    legend.className = "ballet-booking-mini-legend";
    legend.innerHTML = `
      <span><i data-course="l1"></i>L1</span>
      <span><i data-course="soft-open"></i>软开</span>
      <small>数字为执行优先级 · 不限老师 · 大教室优先</small>
    `;
    timetable.appendChild(legend);
  }
  return timetable;
}

function getBalletBookingTiming(lastRun = {}) {
  const records = Array.isArray(lastRun?.records) ? lastRun.records : [];
  const durations = records
    .map((record) => Number(record?.elapsedMilliseconds))
    .filter((duration) => Number.isFinite(duration) && duration > 0);
  const summedMilliseconds = durations.reduce((total, duration) => total + duration, 0);
  const criticalPathMilliseconds = Number(lastRun?.criticalPathMilliseconds);
  const totalMilliseconds = Number.isFinite(criticalPathMilliseconds) && criticalPathMilliseconds > 0
    ? Math.round(criticalPathMilliseconds)
    : durations.length
      ? Math.round(summedMilliseconds)
      : null;
  return {
    totalMilliseconds,
    averageMilliseconds: durations.length
      ? Math.round(summedMilliseconds / durations.length)
      : null,
    targetCount: durations.length,
  };
}

function formatBalletBookingDuration(milliseconds) {
  const duration = Number(milliseconds);
  if (!Number.isFinite(duration) || duration <= 0) return "--";
  if (duration < 1000) return `${Math.round(duration)} ms`;
  return `${(duration / 1000).toFixed(1)} s`;
}

const BALLET_PLAN_WEEKDAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

function getBalletPlanWeekStart(offset = balletPlanWeekOffset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + offset * 7);
  return date;
}

function getBalletPlanWeekDates(offset = balletPlanWeekOffset) {
  const start = getBalletPlanWeekStart(offset);
  return BALLET_PLAN_WEEKDAYS.map((weekday, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return { date: localDateKey(date), weekday };
  });
}

function getBalletPlanWeekLabel(offset = balletPlanWeekOffset) {
  return BALLET_PLAN_WEEK_LABELS.get(offset) || "本周";
}

function getBalletPlanRecordStatus(record = {}) {
  const bookingStatus = String(
    record.bookingStatus || record.status || record.availability || record.attendanceStatus || "",
  ).toLowerCase();
  const labels = {
    booked: "已预约",
    already_booked: "已预约",
    waitlisted: "候补中",
    already_waitlisted: "候补中",
    waitlist: "候补中",
    attended: "已上完",
    transferred: "已转出",
  };
  if (labels[bookingStatus]) return { key: bookingStatus, label: labels[bookingStatus] };
  if (BALLET_BOOKING_RECORD_STATUS[bookingStatus]) {
    return { key: bookingStatus, label: BALLET_BOOKING_RECORD_STATUS[bookingStatus] };
  }
  return { key: bookingStatus || "planned", label: bookingStatus ? "待确认" : "已安排" };
}

function balletPlanCourseKey(record = {}) {
  const rawType = String(record.courseType || "").trim().toLowerCase();
  const rawLevel = String(record.level || "").replace(/\s+/g, "").toLowerCase();
  const targetTone = balletBookingTargetTone(record);
  const normalizedName = balletCourseName(record).replace(/\s+/g, "").toLowerCase();
  let courseIdentity = normalizedName;
  if (rawType === "ballet" || normalizedName.includes("芭蕾") || targetTone === "l1") {
    const level = rawLevel && rawLevel !== "none"
      ? rawLevel
      : normalizedName.includes("l1.5")
        ? "l1.5"
        : normalizedName.includes("l1")
          ? "l1"
          : "unknown";
    courseIdentity = `ballet:${level}`;
  } else if (rawType === "soft_open" || targetTone === "soft-open") {
    courseIdentity = "soft-open";
  } else if (rawType && rawType !== "other") {
    courseIdentity = rawType;
  }
  return [
    balletRecordDate(record),
    balletStartTime(record),
    balletEndTime(record),
    courseIdentity,
  ].join("|");
}

function getBalletPlanAvailability(record = {}) {
  const status = getBalletPlanRecordStatus(record).key;
  if (["booked", "already_booked"].includes(status)) return "booked";
  if (["waitlisted", "already_waitlisted", "waitlist"].includes(status)) return "waitlist";
  if (status === "attended") return "attended";
  return status || "available";
}

function getBalletBookingSnapshotRecords() {
  const records = [];
  const add = (record, source) => {
    const date = balletRecordDate(record);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    records.push({ ...record, date, _planSource: source });
  };
  getBalletUpcomingRecords().forEach((record) => add(record, "upcoming"));
  const timetableDays = Array.isArray(balletData.timetable?.days) ? balletData.timetable.days : [];
  timetableDays.forEach((day) => {
    (Array.isArray(day.records) ? day.records : [])
      .filter((record) => ["booked", "waitlist"].includes(String(record.availability || "").toLowerCase()))
      .forEach((record) => add({
        ...record,
        date: day.date,
        bookingStatus: record.bookingStatus || record.availability,
      }, "timetable"));
  });

  const unique = new Map();
  const sourceOrder = { upcoming: 2, timetable: 1 };
  records.forEach((record) => {
    const key = balletPlanCourseKey(record);
    const current = unique.get(key);
    if (!current || sourceOrder[record._planSource] >= sourceOrder[current._planSource]) {
      unique.set(key, record);
    }
  });
  return [...unique.values()].sort((left, right) =>
    `${left.date}T${balletStartTime(left) || "00:00"}`.localeCompare(
      `${right.date}T${balletStartTime(right) || "00:00"}`,
    ),
  );
}

// Only join a personal record to a single slot in that studio's snapshot.
function uniqueDanceSlots(records, keyFor) {
  const slots = new Map();
  for (const record of records) {
    const key = keyFor(record);
    if (key) slots.set(key, slots.has(key) ? null : record);
  }
  return slots;
}

function balletTimetableIndex() {
  const slots = getBalletTimetableDays().flatMap(day =>
    (Array.isArray(day.records) ? day.records : []).map(item => ({ ...item, date: day.date })));
  return { slots, byVenue: uniqueDanceSlots(slots, balletTimetableCourseAndVenueKey) };
}

function withBalletSlotCounts(record, byVenue) {
  const slot = byVenue.get(balletTimetableCourseAndVenueKey(record));
  if (!slot || (balletTeacher(record) && balletTeacher(slot) && balletTeacher(record) !== balletTeacher(slot))) {
    return record;
  }
  const { bookedCount, capacity, waitlistCount, bookedAvatarUrls } = slot;
  return { ...record, bookedCount, capacity, waitlistCount, bookedAvatarUrls };
}

function getBalletPlanActualRecords({ slots, byVenue } = balletTimetableIndex()) {
  const records = [];
  const transfers = Array.isArray(balletData.transferredRecords) ? balletData.transferredRecords : [];
  const transferredKeys = new Set(transfers.map(balletTimetableCourseAndVenueKey));
  const add = (record, source) => {
    const date = balletRecordDate(record);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    records.push({ ...record, date, _planSource: source });
  };
  (Array.isArray(balletData.records) ? balletData.records : []).forEach((record) => add(record, "history"));
  getBalletUpcomingRecords().forEach((record) => add(record, "upcoming"));
  for (const course of slots) {
    if (["booked", "waitlist", "attended"].includes(String(course.availability || "").toLowerCase())) {
      add(course, "timetable");
    }
  }
  const lastRecords = Array.isArray(balletBookingFastData?.lastRun?.records)
    ? balletBookingFastData.lastRun.records
    : [];
  const balletSnapshotAt = Date.parse(String(balletData.dataAsOf || balletData.sync?.lastSuccessAt || ""));
  const fastRunAt = Date.parse(String(
    balletBookingFastData?.lastRun?.attemptedAt || balletBookingFastData?.lastAttemptAt || "",
  ));
  const fastRunIsCurrent = !Number.isFinite(balletSnapshotAt)
    || !Number.isFinite(fastRunAt)
    || fastRunAt >= balletSnapshotAt;
  if (fastRunIsCurrent) lastRecords.forEach((record) => add(record, "last-run"));

  const unique = new Map();
  records.forEach((record) => {
    if (transferredKeys.has(balletTimetableCourseAndVenueKey(record))) return;
    const key = balletPlanCourseKey(record);
    const current = unique.get(key);
    const sourceOrder = { upcoming: 4, timetable: 3, history: 2, "last-run": 1 };
    if (!current || sourceOrder[record._planSource] >= sourceOrder[current._planSource]) {
      unique.set(key, record);
    }
  });
  return [...unique.values(), ...transfers].map(record =>
    record._planSource === "timetable" ? record : withBalletSlotCounts(record, byVenue));
}

function createBalletPlanWeekCourse(record = {}, options = {}) {
  if (!options.planned) {
    const interval = balletTimetableInterval(record);
    const course = createBalletTimetableCourse(
      {
        ...record,
        availability: options.getStatus ? record.availability : getBalletPlanAvailability(record),
        durationMinutes: record.durationMinutes || (interval ? interval.end - interval.start : undefined),
      },
      false,
      { showCountsOnCard: Boolean(record.overview), getStatus: options.getStatus },
    );
    course.classList.add("is-plan");
    course.tabIndex = 0;
    return course;
  }
  const article = document.createElement("article");
  article.className = "ballet-plan-week-course";
  article.dataset.course = balletBookingTargetTone(record);
  article.dataset.kind = options.planned ? "planned" : "actual";
  const status = options.planned
    ? { key: "planned", label: "准备抢" }
    : getBalletPlanRecordStatus(record);
  article.dataset.state = status.key;

  const title = document.createElement("strong");
  title.textContent = balletCourseName(record);
  const plannedTimeLabel = String(record.startTime || "").trim();
  const timeText = options.planned
    ? (record.weekday === "周六" && ["", "全天", "18:00 前", "18:00 前结束"].includes(plannedTimeLabel)
      ? "19:10 前结束"
      : plannedTimeLabel || "时间待确认")
    : [balletStartTime(record), balletEndTime(record)].filter(Boolean).join("–")
      || String(record.startTime || "时间待确认");
  const detail = document.createElement("small");
  const teacherText = balletTeacher(record) || "老师待确认";
  detail.textContent = (options.planned ? [timeText, teacherText] : [teacherText, timeText]).join(" · ");
  const state = document.createElement("span");
  state.className = "ballet-plan-week-state";
  state.textContent = status.label;
  article.append(title, detail);

  if (options.priority) {
    const priority = document.createElement("em");
    priority.textContent = `优先 ${String(options.priority).padStart(2, "0")}`;
    article.appendChild(priority);
  }
  article.appendChild(state);
  article.title = [title.textContent, detail.textContent, record.venue, state.textContent].filter(Boolean).join(" · ");
  return article;
}

function createBalletPlanWeekHeader(date, weekday) {
  const header = document.createElement("header");
  header.className = "ballet-plan-week-day-header";
  header.dataset.dayState = getBalletTimetableDayState(date);
  const name = document.createElement("strong");
  name.textContent = weekday;
  const dateNode = document.createElement("time");
  dateNode.dateTime = date;
  dateNode.textContent = date.slice(5).replace("-", "/");
  header.append(name, dateNode);
  return header;
}

function renderBalletPlanWeekTargets(container, weekDates, weekTargets, allTargets) {
  container.dataset.mode = "targets";
  container.style.removeProperty("--ballet-plan-time-rows");
  container.style.removeProperty("--ballet-plan-room-columns");
  weekDates.forEach(({ date, weekday }) => {
    const day = document.createElement("section");
    day.className = "ballet-plan-week-day";
    day.dataset.dayState = getBalletTimetableDayState(date);
    const header = createBalletPlanWeekHeader(date, weekday);
    const courses = document.createElement("div");
    courses.className = "ballet-plan-week-courses";
    const dayTargets = weekTargets.filter((target) => target.date === date);
    courses.append(
      ...dayTargets.map((target) => createBalletPlanWeekCourse(target, {
        planned: true,
        priority: allTargets.indexOf(target) + 1,
      })),
    );
    if (!courses.childElementCount) {
      const empty = document.createElement("span");
      empty.className = "ballet-plan-week-empty";
      empty.textContent = "暂无安排";
      courses.appendChild(empty);
    }
    day.append(header, courses);
    container.appendChild(day);
  });
}

function buildBalletPlanTimelineRows(days = []) {
  const intervals = days.flatMap((day) =>
    (Array.isArray(day.records) ? day.records : [])
      .map(balletTimetableInterval)
      .filter(Boolean),
  );
  if (!intervals.length) return [];

  const merged = intervals
    .slice()
    .sort((left, right) => left.start - right.start || left.end - right.end)
    .reduce((groups, interval) => {
      const previous = groups[groups.length - 1];
      if (previous && interval.start <= previous.end) {
        previous.end = Math.max(previous.end, interval.end);
      } else {
        groups.push({ start: interval.start, end: interval.end });
      }
      return groups;
    }, []);
  const compressedGaps = merged.slice(0, -1)
    .map((interval, index) => ({ start: interval.end, end: merged[index + 1].start }))
    .filter((gap) => gap.end - gap.start >= 60);
  const firstMinute = merged[0].start;
  const lastMinute = merged[merged.length - 1].end;
  const rows = [];

  for (let minute = firstMinute; minute < lastMinute;) {
    const gap = compressedGaps.find((item) => item.start === minute);
    if (gap) {
      rows.push({
        type: "gap",
        startMinute: gap.start,
        endMinute: gap.end,
        trackCount: 1,
        labelMinute: Math.ceil(gap.start / 60) * 60,
      });
      minute = gap.end;
      continue;
    }

    const nextHour = (Math.floor(minute / 60) + 1) * 60;
    const nextGap = compressedGaps.find((item) => item.start > minute);
    const endMinute = Math.min(lastMinute, nextHour, nextGap?.start ?? lastMinute);
    rows.push({
      type: "time",
      startMinute: minute,
      endMinute,
      trackCount: endMinute - minute,
      labelMinute: minute % 60 === 0 ? minute : null,
    });
    minute = endMinute;
  }
  return rows;
}

function renderBalletPlanWeekTimeline(container, weekDates, actualRecords, {
  rooms = BALLET_TIMETABLE_ROOMS,
  roomKey = balletTimetableRoomKey,
  minLaneWidth = 0,
  getStatus,
} = {}) {
  const days = weekDates.map(({ date, weekday }) => ({
    date,
    weekday,
    records: actualRecords
      .filter((record) => record.date === date)
      .sort((left, right) =>
        String(balletStartTime(left)).localeCompare(String(balletStartTime(right))),
      ),
  }));
  const rows = buildBalletPlanTimelineRows(days);
  if (!rows.length) {
    renderBalletPlanWeekTargets(container, weekDates, [], []);
    return;
  }

  container.dataset.mode = "timeline";
  const roomColumns = days.flatMap((day) => {
    const hasUnknownRoom = day.records.some((record) => roomKey(record) === "unknown");
    return rooms.map((room) => {
      const matches = day.records.filter((record) => roomKey(record) === room.key);
      if (!hasUnknownRoom && !matches.length) return "minmax(var(--ballet-plan-empty-room-width), var(--ballet-plan-empty-flex, 0.34fr))";
      if (!minLaneWidth) return "minmax(var(--ballet-plan-active-room-width), 1fr)";
      const lanes = layoutBalletTimetableRecords(matches).laneCount;
      return "minmax(" + (lanes * minLaneWidth) + "px, " + lanes + "fr)";
    });
  });
  container.style.setProperty("--ballet-plan-room-columns", roomColumns.join(" "));
  container.style.setProperty(
    "--ballet-plan-time-rows",
    rows
      .map((row) => row.type === "gap"
        ? "24px"
        : `repeat(${row.trackCount}, var(--ballet-plan-minute-height))`)
      .join(" "),
  );

  let nextGridLine = 3;
  const minuteGridLines = new Map();
  const layoutRows = rows.map((row) => {
    const startLine = nextGridLine;
    const endLine = startLine + row.trackCount;
    nextGridLine = endLine;
    if (row.type === "time") {
      for (let minute = 0; minute <= row.trackCount; minute += 1) {
        minuteGridLines.set(row.startMinute + minute, startLine + minute);
      }
    } else {
      minuteGridLines.set(row.startMinute, startLine);
      minuteGridLines.set(row.endMinute, endLine);
    }
    return { ...row, startLine, endLine };
  });

  const corner = document.createElement("div");
  corner.className = "ballet-plan-week-time-corner";
  corner.textContent = "时间";
  corner.style.gridColumn = "1";
  corner.style.gridRow = "1 / 3";
  container.appendChild(corner);

  days.forEach((day, index) => {
    const header = createBalletPlanWeekHeader(day.date, day.weekday);
    header.style.gridColumn = `${index * 2 + 2} / span 2`;
    header.style.gridRow = "1";
    container.appendChild(header);
    rooms.forEach((room, roomIndex) => {
      const roomHeader = createBalletTimetableRoomHeader(
        room,
        getBalletTimetableDayState(day.date),
      );
      roomHeader.classList.add("ballet-plan-week-room");
      roomHeader.style.gridColumn = String(index * 2 + roomIndex + 2);
      roomHeader.style.gridRow = "2";
      container.appendChild(roomHeader);
    });
  });

  layoutRows.forEach((row, rowIndex) => {
    const time = document.createElement("div");
    time.className = "ballet-plan-week-time";
    time.dataset.rowType = row.type;
    time.dataset.rowEdge =
      layoutRows.length === 1 ? "both" : rowIndex === 0 ? "start" : rowIndex === layoutRows.length - 1 ? "end" : "middle";
    const labelText = row.type === "time" && Number.isFinite(row.labelMinute)
      ? formatBalletTimetableHour(Math.floor(row.labelMinute / 60))
      : "";
    if (labelText) {
      const label = document.createElement("span");
      label.textContent = labelText;
      time.appendChild(label);
    }
    time.style.gridColumn = "1";
    time.style.gridRow = `${row.startLine} / ${row.endLine}`;
    container.appendChild(time);
  });

  const finalRow = layoutRows[layoutRows.length - 1];
  if (finalRow) {
    const terminal = document.createElement("div");
    terminal.className = "ballet-plan-week-time ballet-plan-week-end-time";
    terminal.style.gridColumn = "1";
    terminal.style.gridRow = `${nextGridLine} / span 1`;
    const spacer = document.createElement("div");
    spacer.className = "ballet-plan-week-end-spacer";
    spacer.style.gridColumn = "2 / -1";
    spacer.style.gridRow = `${nextGridLine} / span 1`;
    container.append(terminal, spacer);
  }

  days.forEach((day, index) => {
    const dayState = getBalletTimetableDayState(day.date);
    const dayStartColumn = index * 2 + 2;
    rooms.forEach((room, roomIndex) => {
      layoutRows.forEach((row, rowIndex) => {
        const cell = document.createElement("div");
        cell.className = "ballet-plan-week-cell";
        cell.dataset.dayState = dayState;
        cell.dataset.room = room.key;
        cell.dataset.rowType = row.type;
        cell.dataset.rowEdge =
          layoutRows.length === 1 ? "both" : rowIndex === 0 ? "start" : rowIndex === layoutRows.length - 1 ? "end" : "middle";
        cell.style.gridColumn = String(dayStartColumn + roomIndex);
        cell.style.gridRow = `${row.startLine} / ${row.endLine}`;
        container.appendChild(cell);
      });
    });

    [...rooms, { key: "unknown", label: "未标注教室" }].forEach(
      (room, roomIndex) => {
        const roomRecords = day.records.filter(
          (record) => roomKey(record) === room.key,
        );
        const layout = layoutBalletTimetableRecords(roomRecords);
        layout.items.forEach(({ record, interval, lane, laneCount }) => {
          const startLine = minuteGridLines.get(interval.start);
          const endLine = minuteGridLines.get(interval.end);
          if (!startLine || !endLine || endLine <= startLine) return;
          const course = createBalletPlanWeekCourse(record, { getStatus });
          course.dataset.dayState = dayState;
          course.dataset.room = room.key;
          course.dataset.overlap = laneCount > 1 ? "true" : "false";
          course.style.gridColumn = room.key === "unknown"
            ? `${dayStartColumn} / span 2`
            : String(dayStartColumn + roomIndex);
          course.style.gridRow = `${startLine} / ${endLine}`;
          course.style.setProperty("--ballet-lane-left", `${(lane * 100) / laneCount}%`);
          course.style.setProperty("--ballet-lane-width", `${100 / laneCount}%`);
          container.appendChild(course);
        });
      },
    );
  });

  const todayIndex = days.findIndex((day) => day.date === localDateKey());
  const now = new Date();
  const nowLine = minuteGridLines.get(now.getHours() * 60 + now.getMinutes());
  if (todayIndex >= 0 && nowLine) {
    const marker = document.createElement("div");
    marker.className = "ballet-plan-week-now-line";
    marker.style.gridColumn = "2 / -1";
    marker.style.gridRow = `${nowLine} / span 1`;
    marker.setAttribute("aria-hidden", "true");
    const label = document.createElement("time");
    label.className = "ballet-plan-week-now-label";
    label.dateTime = now.toISOString();
    label.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    label.style.gridColumn = "1";
    label.style.gridRow = `${nowLine} / span 1`;
    label.setAttribute("aria-hidden", "true");
    container.append(marker, label);
  }
}

function renderBalletPlanWeek() {
  const container = qs("#ballet-plan-week-days");
  if (!container) return;
  if (container.contains(balletTooltipCard)) hideBalletCourseTooltip();
  const weekDates = getBalletPlanWeekDates();
  const dateSet = new Set(weekDates.map((item) => item.date));
  const actualRecords = getBalletPlanActualRecords().filter((record) => dateSet.has(record.date));
  const targets = Array.isArray(balletBookingFastData?.targets) ? balletBookingFastData.targets : [];
  const weekTargets = targets.filter((target) => dateSet.has(String(target.date || "")));
  const lastRecords = Array.isArray(balletBookingFastData?.lastRun?.records)
    ? balletBookingFastData.lastRun.records
    : [];
  const hasRunForWeek = lastRecords.some((record) => dateSet.has(balletRecordDate(record)));
  const showTargets = balletPlanWeekOffset > 0
    && actualRecords.length === 0
    && weekTargets.length > 0
    && !hasRunForWeek;

  const weekLabel = getBalletPlanWeekLabel();
  setText("#ballet-plan-week-label", weekLabel);
  setText(
    "#ballet-plan-week-range",
    `${weekDates[0].date.slice(5).replace("-", "/")}–${weekDates[6].date.slice(5).replace("-", "/")}`,
  );
  const previous = qs("#ballet-plan-week-prev");
  const next = qs("#ballet-plan-week-next");
  if (previous) {
    previous.disabled = balletPlanWeekOffset <= BALLET_PLAN_WEEK_MIN_OFFSET;
    previous.setAttribute(
      "aria-label",
      previous.disabled ? "已经是最早一周" : `查看${getBalletPlanWeekLabel(balletPlanWeekOffset - 1)}`,
    );
  }
  if (next) {
    next.disabled = balletPlanWeekOffset >= BALLET_PLAN_WEEK_MAX_OFFSET;
    next.setAttribute(
      "aria-label",
      next.disabled ? "已经是最晚一周" : `查看${getBalletPlanWeekLabel(balletPlanWeekOffset + 1)}`,
    );
  }

  container.replaceChildren();
  if (showTargets) renderBalletPlanWeekTargets(container, weekDates, weekTargets, targets);
  else renderBalletPlanWeekTimeline(container, weekDates, actualRecords);

}

function getBalletBookingResultSummary(records = []) {
  const booked = new Set(["booked", "already_booked"]);
  const waitlist = new Set(["waitlisted", "already_waitlisted", "waitlist"]);
  return records.reduce(
    (summary, record) => {
      const status = String(record.status || record.bookingStatus || "").toLowerCase();
      if (booked.has(status)) summary.booked += 1;
      else if (waitlist.has(status)) {
        summary.waitlist += 1;
        const position = Number(record.waitlistPosition);
        if (Number.isInteger(position) && position > 0) summary.positions.push(position);
      } else summary.missed += 1;
      return summary;
    },
    { booked: 0, waitlist: 0, missed: 0, positions: [] },
  );
}

function renderBalletBookingFast() {
  const statusKey = String(balletBookingFastData?.lastStatus || "waiting");
  const statusState =
    BALLET_BOOKING_FAST_STATUS[statusKey] || BALLET_BOOKING_FAST_STATUS.stopped;
  const statusNode = qs("#ballet-booking-fast-status");
  const workspaceStatusNode = qs("#ballet-booking-workspace-status");
  setText("#ballet-booking-fast-status", statusState.label);
  if (statusNode) statusNode.dataset.state = statusState.tone;
  setText("#ballet-booking-workspace-status", statusState.label);
  if (workspaceStatusNode) workspaceStatusNode.dataset.state = statusState.tone;
  setText(
    "#ballet-booking-fast-next",
    formatBalletSessionTimestamp(balletBookingFastData?.nextRunAt),
  );
  setText(
    "#ballet-booking-fast-last",
    formatBalletSessionTimestamp(balletBookingFastData?.lastAttemptAt),
  );
  setText(
    "#ballet-booking-fast-total",
    `${Math.max(0, Math.floor(balletNumber(balletBookingFastData?.totalBooked)))} 约 · ${Math.max(0, Math.floor(balletNumber(balletBookingFastData?.totalWaitlisted)))} 候`,
  );
  setText(
    "#ballet-booking-fast-priority",
    `长期规则：${balletBookingFastData?.prioritySummary || (balletBookingFastData?.priorityOrder || []).join(" > ")}`,
  );

  const targets = Array.isArray(balletBookingFastData?.targets)
    ? balletBookingFastData.targets
    : [];
  const usesWeeklyRules = balletBookingFastData?.planMode === "weekly-rules";
  const lastRecords = Array.isArray(balletBookingFastData?.lastRun?.records)
    ? balletBookingFastData.lastRun.records
    : [];
  const upcomingCount = getBalletUpcomingSummaryRecords().length;
  const grabbedCount = Math.max(
    0,
    Math.floor(balletNumber(balletBookingFastData?.totalBooked)),
  );
  const waitlistedCount = Math.max(
    0,
    Math.floor(balletNumber(balletBookingFastData?.totalWaitlisted)),
  );
  const timing = getBalletBookingTiming(balletBookingFastData?.lastRun);
  const timingSampleCount = Math.max(
    0,
    Math.floor(balletNumber(balletBookingFastData?.timingSampleCount)),
  );
  const averageCriticalPathMilliseconds = Number(
    balletBookingFastData?.averageCriticalPathMilliseconds,
  );
  const resultSummary = getBalletBookingResultSummary(lastRecords);
  setText("#ballet-booking-result-count", `${lastRecords.length} 节课程`);
  setText(
    "#ballet-booking-result-time",
    balletBookingFastData?.lastAttemptAt
      ? formatBalletSessionTimestamp(balletBookingFastData.lastAttemptAt).replace(/^\d{4}-/, "")
      : "暂无执行",
  );
  setText("#ballet-booking-result-booked", `${resultSummary.booked} 节`);
  setText("#ballet-booking-result-waitlist", `${resultSummary.waitlist} 节`);
  setText("#ballet-booking-result-missed", `${resultSummary.missed} 节`);
  setText(
    "#ballet-booking-result-duration",
    formatBalletBookingDuration(timing.totalMilliseconds),
  );
  setText(
    "#ballet-booking-result-duration-detail",
    timing.targetCount && Number.isFinite(timing.averageMilliseconds)
      ? `${timing.targetCount} 个目标 · 平均 ${formatBalletBookingDuration(timing.averageMilliseconds)}/节`
      : "暂无有效执行耗时",
  );
  setText(
    "#ballet-booking-result-waitlist-detail",
    resultSummary.positions.length
      ? `当前排位 ${resultSummary.positions.sort((a, b) => a - b).join(" / ")}`
      : resultSummary.waitlist
        ? "候补排位待更新"
        : "本次无候补",
  );
  setText("#ballet-booking-grabbed", `${grabbedCount} 节`);
  setText("#ballet-booking-waitlisted", `${waitlistedCount} 节`);
  setText("#ballet-booking-health", statusState.label);
  setText(
    "#ballet-booking-health-detail",
    balletBookingFastData?.lastAttemptAt
      ? `最近执行 ${formatBalletSessionTimestamp(balletBookingFastData.lastAttemptAt).replace(/^\d{4}-/, "")}`
      : `下次执行 ${formatBalletSessionTimestamp(balletBookingFastData?.nextRunAt).replace(/^\d{4}-/, "")}`,
  );
  setText(
    "#ballet-booking-average",
    formatBalletBookingDuration(averageCriticalPathMilliseconds),
  );
  setText(
    "#ballet-booking-average-detail",
    timingSampleCount
      ? `累计 ${timingSampleCount} 次真实抢课`
      : "暂无历史耗时",
  );
  setText(
    "#ballet-course-plan-count",
    `${upcomingCount} 约 · ${targets.length} ${usesWeeklyRules ? "规则" : "抢"}`,
  );
  renderBalletPlanWeek();
}

function balletRecordDate(item = {}) {
  return String(item.date || item.classDate || item.startDate || item.startAt || item.startTime || "").slice(0, 10);
}

function balletStartTime(item = {}) {
  const direct = String(item.startTime || item.time || "");
  return formatTimeShort(direct || item.startAt || item.datetime || "");
}

function balletEndTime(item = {}) {
  return formatTimeShort(item.endTime || item.endAt || "");
}

function balletCourseName(item = {}) {
  return item.courseName || item.name || item.course || item.title || "未命名课程";
}

function danceCourseTitle(row) {
  const name = balletCourseName(row);
  const topic = row.lessonTopic;
  if (!topic) return name;
  return topic.startsWith("《") ? name + topic : name + " · " + topic;
}

function balletTeacher(item = {}) {
  return item.teacherName || item.teacher || item.instructor || "";
}

function getBalletUpcomingRecords() {
  if (Array.isArray(balletData.upcoming)) return balletData.upcoming;
  return Array.isArray(balletData.upcoming?.records) ? balletData.upcoming.records : [];
}

function balletTimetableCourseKey(record = {}) {
  const courseName = balletCourseName(record).replace(/\s+/g, "").toLowerCase();
  return [
    balletRecordDate(record),
    balletStartTime(record),
    balletEndTime(record),
    courseName,
  ].join("|");
}

function balletTimetableCourseAndVenueKey(record = {}) {
  const venue = String(record.venue || "").replace(/\s+/g, "");
  return venue ? `${balletTimetableCourseKey(record)}|${venue}` : "";
}

function getBalletTimetableWaitlistPosition(record = {}) {
  const directPosition = Number(record.waitlistPosition);
  if (Number.isInteger(directPosition) && directPosition > 0) return directPosition;
  const courseKey = balletTimetableCourseKey(record);
  const booking = getBalletUpcomingRecords().find(
    (item) =>
      balletTimetableCourseKey(item) === courseKey
      && String(item.bookingStatus || item.status || "").toLowerCase() === "waitlist",
  );
  const matchedPosition = Number(booking?.waitlistPosition);
  return Number.isInteger(matchedPosition) && matchedPosition > 0 ? matchedPosition : null;
}

function balletClassBoundary(item = {}) {
  const date = balletRecordDate(item);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Number.NaN;
  const time = balletEndTime(item) || balletStartTime(item) || "23:59";
  if (!/^\d{2}:\d{2}$/.test(time)) return Number.NaN;
  return Date.parse(`${date}T${time}:00+08:00`);
}

function getBalletNextClass() {
  const direct = balletData.nextClass || balletData.summary?.nextClass;
  const directBoundary = balletClassBoundary(direct);
  if (direct && (!Number.isFinite(directBoundary) || directBoundary >= Date.now())) {
    return direct;
  }
  return getBalletFutureClasses()[0] || null;
}

function getBalletFutureClasses() {
  return [...getBalletUpcomingRecords()]
    .filter((item) =>
      !["cancelled", "canceled", "已取消"].includes(
        String(item.bookingStatus || item.status || "").toLowerCase(),
      ),
    )
    .filter((item) => {
      const boundary = balletClassBoundary(item);
      return !Number.isFinite(boundary) || boundary >= Date.now();
    })
    .sort((a, b) => {
      const left = `${balletRecordDate(a)}T${balletStartTime(a) || "00:00"}`;
      const right = `${balletRecordDate(b)}T${balletStartTime(b) || "00:00"}`;
      return left.localeCompare(right);
    });
}

function getBalletUpcomingSummaryRecords() {
  const today = localDateKey();
  const records = getBalletBookingSnapshotRecords().filter(
    (record) => balletRecordDate(record) >= today,
  );
  const dates = [...new Set(records.map((record) => balletRecordDate(record)).filter(Boolean))]
    .sort()
    .slice(0, 3);
  const dateSet = new Set(dates);
  return records.filter((record) => dateSet.has(balletRecordDate(record)));
}

function getBalletStatusLabel(value) {
  const status = String(value || "").trim().toLowerCase();
  if (["confirmed", "booked", "reserved", "success", "已预约", "预约成功"].includes(status)) return "已预约";
  if (["waitlist", "waiting", "candidate", "排队中", "候补", "候补中"].includes(status)) return "排队中";
  if (["completed", "attended", "已上课", "已完成"].includes(status)) return "已上课";
  if (["cancelled", "canceled", "已取消"].includes(status)) return "已取消";
  return value ? String(value) : "待确认";
}

function getBalletBookingStatusLabel(record = {}) {
  const label = getBalletStatusLabel(record.bookingStatus || record.status);
  const position = Math.max(0, Math.floor(balletNumber(record.waitlistPosition)));
  return label === "排队中" && position > 0 ? `排队第 ${position} 位` : label;
}

function getBalletUiState() {
  const sync = balletData.sync || {};
  const cacheState = String(sync.cacheState || "").toLowerCase();
  const attempt = String(sync.lastAttemptStatus || "").toLowerCase();
  const authStatus = String(balletData.authHealth?.status || balletData.authHealth || "").toLowerCase();
  const errorCode = String(sync.errorCode || balletData.authHealth?.errorCode || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 48);
  const browserHealth = browserDataHealth.get("ballet");
  const hasCachedData = DATA_SOURCE_OPTIONS.ballet.hasData(balletData);
  const authError = [attempt, authStatus, errorCode].some(
    (value) =>
      value.includes("auth") ||
      value.includes("session") ||
      value.includes("oauth") ||
      value.includes("forbidden") ||
      value.includes("wechat") ||
      value === "401" ||
      value === "403",
  );

  if (authError) {
    return {
      key: "auth",
      label: "需重新登录",
      title: "闻道登录态已失效",
      message: hasCachedData
        ? "仍显示最后一次成功缓存。请在电脑微信重新进入约课页面，并安全刷新服务器凭据后恢复同步。"
        : "请在电脑微信重新进入约课页面，并安全刷新服务器凭据后恢复同步。",
      hasCachedData,
    };
  }

  if (attempt && !["success", "ok", "waiting", "pending", "idle"].includes(attempt)) {
    const sourceChanged = attempt.includes("source") || attempt.includes("parse") || errorCode.includes("source") || errorCode.includes("parse");
    const networkError = attempt.includes("network") || errorCode.includes("network") || errorCode.includes("timeout");
    return {
      key: "error",
      label: "同步失败",
      title: sourceChanged ? "闻道数据结构发生变化" : networkError ? "服务器连接闻道失败" : "课程数据更新失败",
      message: hasCachedData
        ? "已停止覆盖并保留最后一次成功缓存，凭据和原始响应不会显示在页面中。"
        : "当前没有可用缓存，凭据和原始响应不会显示在页面中。",
      hasCachedData,
    };
  }

  if (browserHealth?.status === "failed") {
    return {
      key: "error",
      label: "读取失败",
      title: "暂时无法读取最新芭蕾数据",
      message: hasCachedData ? "仍显示浏览器中的最后一次成功缓存。" : "当前没有可用缓存，请稍后重新刷新 MaxNow。",
      hasCachedData,
    };
  }

  if (cacheState === "stale") {
    return {
      key: "stale",
      label: "数据过期",
      title: "课程缓存已经过期",
      message: "页面仍保留最后一次成功内容，请以闻道当前页面为准。",
      hasCachedData,
    };
  }

  if (browserHealth?.status === "cached") {
    return { key: "waiting", label: "缓存待校验", title: "", message: "", hasCachedData };
  }

  if (sync.lastSuccessAt || balletData.dataAsOf || cacheState === "fresh") {
    return { key: "success", label: "已同步", title: "", message: "", hasCachedData };
  }

  return {
    key: "waiting",
    label: "等待同步",
    title: "等待首次同步",
    message: "同步成功后会显示上课记录、预约和学习趋势。",
    hasCachedData,
  };
}

function formatBalletUpdatedAt() {
  const value = balletData.dataAsOf || balletData.sync?.lastSuccessAt || "";
  return value ? formatSourceUpdatedAt(value) : "尚未同步";
}

function formatBalletUpdatedAtCompact() {
  const value = balletData.dataAsOf || balletData.sync?.lastSuccessAt || "";
  return formatTopbarUpdatedAtCompact(value);
}

function formatTopbarUpdatedAtCompact(value) {
  const text = normalizeSourceUpdatedAt(value);
  const match = text.match(/^\d{4}-(\d{2})-(\d{2})(?:\s+(\d{2}:\d{2}))?$/);
  return match
    ? `${Number(match[1])}/${Number(match[2])}${match[3] ? ` ${match[3]}` : ""}`
    : text || "尚未同步";
}

function renderTopbarDataStatus(key, data, updatedAt, updatedSelector, statusSelector) {
  const options = DATA_SOURCE_OPTIONS[key];
  const health = browserDataHealth.get(key) || dataHealthStatus(options, data);
  const updatedNode = qs(updatedSelector);
  setText(
    updatedSelector,
    updatedAt ? `更新 ${formatTopbarUpdatedAtCompact(updatedAt)}` : "数据尚未更新",
  );
  if (updatedNode) {
    updatedNode.title = updatedAt ? `完整更新时间：${formatSourceUpdatedAt(updatedAt)}` : "数据尚未更新";
    if (updatedAt) updatedNode.setAttribute("datetime", updatedAt);
    else updatedNode.removeAttribute("datetime");
  }

  setText(statusSelector, health.statusLabel);
  const statusNode = qs(statusSelector);
  if (statusNode) statusNode.dataset.state = health.status;
}

function getBalletSummary() {
  const summary = balletData.summary || {};
  const anchor = String(balletData.dataAsOf || balletData.sync?.lastSuccessAt || new Date().toISOString());
  const monthKey = anchor.slice(0, 7);
  const currentMonth =
    (balletData.aggregates?.monthly || []).find((item) => String(item.period || item.month || "") === monthKey) ||
    summary.currentMonth ||
    summary.month ||
    {};
  const now = new Date();
  const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  startOfWeek.setDate(startOfWeek.getDate() - ((startOfWeek.getDay() + 6) % 7));
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 7);
  const weekClasses = (balletData.records || []).filter((record) => {
    const value = parseLocalDateTime(balletRecordDate(record));
    return value && value >= startOfWeek && value < endOfWeek;
  }).length;
  return {
    totalClasses: balletNumber(summary.classes ?? summary.totalClasses ?? summary.classCount),
    totalMinutes: Number.isFinite(Number(summary.minutes ?? summary.totalMinutes))
      ? Number(summary.minutes ?? summary.totalMinutes)
      : null,
    unknownDurationClasses: balletNumber(summary.missingDurationClasses ?? summary.unknownDurationClasses),
    monthClasses: balletNumber(currentMonth.classes ?? currentMonth.totalClasses ?? summary.currentMonthClasses),
    monthMinutes: Number.isFinite(Number(currentMonth.minutes ?? currentMonth.totalMinutes ?? summary.currentMonthMinutes))
      ? Number(currentMonth.minutes ?? currentMonth.totalMinutes ?? summary.currentMonthMinutes)
      : null,
    weekClasses: balletNumber(summary.currentWeek?.classes ?? summary.weekClasses ?? weekClasses),
  };
}

function normalizeBalletDistribution(source, kind, metric = "hours") {
  const items = Array.isArray(source)
    ? source
    : source && typeof source === "object"
      ? Object.entries(source).map(([key, value]) =>
          value && typeof value === "object" ? { key, ...value } : { key, classes: value },
        )
      : [];
  const labels =
    kind === "level"
      ? BALLET_LEVEL_LABELS
      : kind === "courseType"
        ? BALLET_COURSE_TYPE_LABELS
        : {};
  const normalized = items
    .map((item) => {
      const key = String(item.key || item.id || item.courseType || item.level || item.label || "").toLowerCase();
      return {
        key,
        label: item.label || labels[key] || item.name || item.courseType || item.level || key || "其他",
        classes: balletNumber(item.classes ?? item.totalClasses ?? item.count ?? item.value),
        minutes: balletMinutes(item),
      };
    })
    .filter((item) => item.classes > 0 || Number(item.minutes) > 0);

  const order = new Map(
    ["L1", "L1.5", "L2", "L3", "L4", "L5", "芭蕾", "软开", "肌肉素质", "技术技巧", "其他"]
      .map((label, index) => [label, index]),
  );
  return normalized.sort(
    (a, b) =>
      (metric === "classes" ? b.classes - a.classes : (b.minutes || 0) - (a.minutes || 0)) ||
      (metric === "classes" ? (b.minutes || 0) - (a.minutes || 0) : b.classes - a.classes) ||
      (kind === "level" || kind === "levelDisplay"
        ? (order.get(a.label) ?? 99) - (order.get(b.label) ?? 99)
        : a.label.localeCompare(b.label, "zh-CN")),
  );
}

function balletTrainingLevelLabel(record = {}) {
  const levelKey = String(record.level || "").trim().toLowerCase();
  if (!BALLET_NO_LEVEL_KEYS.has(levelKey)) {
    return BALLET_LEVEL_LABELS[levelKey] || String(record.level || "").trim();
  }
  const courseTypeKey = String(record.courseType || "").trim().toLowerCase();
  return BALLET_COURSE_TYPE_LABELS[courseTypeKey] || balletCourseName(record) || "其他";
}

function getBalletBreakdownRecords(aggregate = {}) {
  const period = String(aggregate.period || "");
  return getBalletCompletedTrainingRecords().filter((record) => {
    const date = balletRecordDate(record);
    if (activeBalletPeriod === "all") return true;
    return Boolean(period && date.startsWith(period));
  });
}

function aggregateBalletBreakdown(records, kind) {
  const buckets = new Map();
  records.forEach((record) => {
    const label =
      kind === "teacher"
        ? balletTeacher(record) || "老师待确认"
        : balletTrainingLevelLabel(record);
    const item = buckets.get(label) || {
      key: `${kind}:${label}`,
      label,
      classes: 0,
      minutes: 0,
    };
    item.classes += 1;
    item.minutes += balletMinutes(record) || 0;
    buckets.set(label, item);
  });
  return [...buckets.values()];
}

function getBalletTrainingBreakdowns(aggregate = {}) {
  const records = getBalletBreakdownRecords(aggregate);
  return {
    levels: Array.isArray(aggregate.byLevelDisplay)
      ? aggregate.byLevelDisplay
      : aggregateBalletBreakdown(records, "levelDisplay"),
    teachers: Array.isArray(aggregate.byTeacher)
      ? aggregate.byTeacher
      : aggregateBalletBreakdown(records, "teacher"),
  };
}

function createBalletBarItem(item, maxAmount, metric, index = 0) {
  const article = document.createElement("article");
  article.className = "ballet-bar-item";
  const rank = document.createElement("span");
  rank.className = "ballet-bar-rank";
  rank.textContent = String(index + 1).padStart(2, "0");
  rank.setAttribute("aria-hidden", "true");
  article.appendChild(rank);
  const label = document.createElement("strong");
  label.textContent = item.label;
  article.appendChild(label);
  const row = document.createElement("div");
  row.className = "ballet-bar-metric";
  const classes = document.createElement("span");
  classes.textContent = item.classes;
  classes.setAttribute("aria-label", `${item.classes} 节`);
  const hours = document.createElement("span");
  hours.textContent = item.minutes == null ? "—" : formatBalletHours(item.minutes);
  hours.setAttribute("aria-label", `${hours.textContent} 小时`);
  classes.classList.toggle("is-sorted", metric === "classes");
  hours.classList.toggle("is-sorted", metric === "hours");
  row.append(classes, hours);
  article.appendChild(row);
  const track = document.createElement("div");
  track.className = "ballet-bar-track";
  track.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  const amount = metric === "classes" ? item.classes : item.minutes || 0;
  fill.style.width = `${amount / Math.max(1, maxAmount) * 100}%`;
  track.append(fill);
  article.appendChild(track);
  return article;
}

function renderBalletDistribution(selector, source, kind, metric) {
  const container = qs(selector);
  if (!container) return [];
  const items = normalizeBalletDistribution(source, kind, metric);
  container.replaceChildren();
  if (!items.length) {
    container.appendChild(emptyTemplate.content.cloneNode(true));
    return items;
  }
  const maxAmount = Math.max(...items.map((item) => metric === "classes" ? item.classes : item.minutes || 0), 1);
  container.append(...items.map((item, index) => createBalletBarItem(item, maxAmount, metric, index)));
  return items;
}

function getBalletSelectedAggregate() {
  const aggregates = balletData.aggregates || {};
  const now = new Date();
  const year = String(now.getFullYear());
  const month = `${year}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  // The source aggregates include check-ins. Rebuild only while they differ from completed classes.
  const period = activeBalletPeriod === "month" ? month : activeBalletPeriod === "year" ? year : "all";
  const completed = getBalletBreakdownRecords({ period });
  const source = activeBalletPeriod === "all" ? balletData.summary
    : (activeBalletPeriod === "month" ? aggregates.monthly : aggregates.yearly)?.find(item => item.period === period);
  if (Array.isArray(balletData.records) && completed.length !== (source?.classes ?? 0)) {
    return {
      period, ...summarizeBalletTraining(completed),
      byCourseType: trainingGroups(completed, row => BALLET_COURSE_TYPE_LABELS[row.courseType] || "其他"),
    };
  }
  return source || { period, classes: 0, minutes: 0, byCourseType: [], byLevelDisplay: [], byTeacher: [] };
}

function normalizeBalletTrendEntries(source, granularity) {
  if (!Array.isArray(source)) return [];
  return source
    .map((item) => {
      const date = String(
        item.date || item.day || item.month || item.year || item.period || item.label || "",
      ).slice(0, granularity === "year" ? 4 : granularity === "month" ? 7 : 10);
      return {
        date,
        classes: balletNumber(item.classes ?? item.totalClasses ?? item.count),
        minutes: balletNumber(item.minutes ?? item.totalMinutes),
      };
    })
    .filter((item) => item.date);
}

function aggregateBalletRecords(granularity, records = balletData.records || []) {
  const buckets = new Map();
  records.forEach((record) => {
    const date = balletRecordDate(record);
    if (!date) return;
    const key = granularity === "year" ? date.slice(0, 4) : granularity === "month" ? date.slice(0, 7) : date;
    const bucket = buckets.get(key) || { date: key, classes: 0, minutes: 0 };
    bucket.classes += 1;
    bucket.minutes += balletMinutes(record) || 0;
    buckets.set(key, bucket);
  });
  return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function fillBalletMonths(entries, year, monthCount = 12) {
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const visibleMonthCount = Math.max(1, Math.min(12, Math.floor(Number(monthCount)) || 12));
  return Array.from({ length: visibleMonthCount }, (_, index) => {
    const date = `${year}-${String(index + 1).padStart(2, "0")}`;
    return byDate.get(date) || { date, classes: 0, minutes: 0 };
  });
}

function fillBalletDays(entries, month) {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) return entries;
  const days = new Date(year, monthNumber, 0).getDate();
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  return Array.from({ length: days }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`;
    return byDate.get(date) || { date, classes: 0, minutes: 0 };
  });
}

function getBalletTrend() {
  const completed = getBalletCompletedTrainingRecords();
  const today = localDateKey();
  const year = today.slice(0, 4);
  const month = today.slice(0, 7);
  const coverageDate = String(balletData.dataAsOf || balletData.sync?.lastSuccessAt || today).slice(0, 10);
  let entries = [];
  let title = "";
  let xFormatter = (record) => record.date;
  let chartType = "line";

  if (activeBalletPeriod === "month") {
    entries = aggregateBalletRecords("day", completed).filter((entry) => entry.date.startsWith(month));
    entries = fillBalletDays(entries, month);
    title = `${Number(month.slice(5, 7))} 月`;
    xFormatter = (record) => record.date.slice(8);
    chartType = "heatmap";
  } else if (activeBalletPeriod === "year") {
    entries = aggregateBalletRecords("month", completed).filter((entry) => entry.date.startsWith(year));
    entries = fillBalletMonths(entries, year, Number(month.slice(5, 7)));
    title = `${year} 年`;
    xFormatter = (record) => `${Number(record.date.slice(5, 7))}月`;
  } else {
    title = "全部";
  }

  return { entries, title, xFormatter, chartType, coverageDate, month };
}

function balletHeatmapLevel(value, maxValue) {
  if (!value || value <= 0 || maxValue <= 0) return 0;
  return Math.max(1, Math.min(5, Math.ceil((value / maxValue) * 5)));
}

function createBalletMonthHeatmap(records, options = {}) {
  const weekdays = ["一", "二", "三", "四", "五", "六", "日"];
  const firstDate = records[0]?.date || `${options.month}-01`;
  const firstDay = new Date(`${firstDate}T12:00:00`).getDay();
  const leadingBlanks = (firstDay + 6) % 7;
  const maxValue = Math.max(...records.map((record) => Number(record.value) || 0), 0);
  const isClasses = options.metric === "classes";
  const cellValue = (record) => isClasses
    ? `${Math.round(record.value)} 节`
    : `${record.value.toFixed(record.value >= 10 ? 1 : 2).replace(/\.?0+$/, "")} h`;
  const cells = [
    ...Array.from({ length: leadingBlanks }, () => '<span class="ballet-heatmap-cell is-blank" aria-hidden="true"></span>'),
    ...records.map((record) => {
      const uncovered = /^\d{4}-\d{2}-\d{2}$/.test(options.coverageDate)
        && record.date > options.coverageDate
        && record.classes <= 0;
      const level = uncovered ? 0 : balletHeatmapLevel(record.value, maxValue);
      const day = Number(record.date.slice(8, 10));
      const title = uncovered
        ? `${record.date} 尚未纳入同步`
        : `${record.date} ${cellValue(record)}`;
      return `
        <span class="ballet-heatmap-cell" data-level="${level}"${uncovered ? ' data-uncovered="true"' : ""} title="${escapeHtml(title)}" aria-label="${escapeHtml(title)}">
          <span class="ballet-heatmap-day">${day}</span>
          <strong>${uncovered ? "—" : escapeHtml(cellValue(record))}</strong>
        </span>
      `;
    }),
  ];

  return `
    <div class="ballet-month-heatmap" role="img" aria-label="${escapeHtml(options.title)}">
      <div class="ballet-heatmap-weekdays" aria-hidden="true">
        ${weekdays.map((weekday) => `<span>周${weekday}</span>`).join("")}
      </div>
      <div class="ballet-heatmap-grid">${cells.join("")}</div>
      <div class="ballet-heatmap-legend" aria-hidden="true">
        <span>少</span>
        ${Array.from({ length: 5 }, (_, index) => `<i data-level="${index + 1}"></i>`).join("")}
        <span>多</span>
        <em><i data-uncovered="true"></i>尚未纳入同步</em>
      </div>
    </div>
  `;
}

function renderBalletTrend(period = activeBalletPeriod, schoolTrend = null) {
  qsa("[data-ballet-period]").forEach((button) => {
    const active = button.dataset.balletPeriod === period;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const allTime = period === "all";
  const detail = qs("#ballet-training-detail");
  if (detail) detail.hidden = allTime;
  if (allTime) {
    ["#ballet-time-trend-chart", "#ballet-classes-trend-chart"].forEach((selector) => qs(selector)?.replaceChildren());
    return;
  }
  renderTrainingCharts("ballet", schoolTrend || getBalletTrend());
}

function renderTrainingCharts(studio, { entries, title, xFormatter, chartType, coverageDate, month, missingDuration }) {
  const sampleCount = entries.reduce((total, entry) => total + balletNumber(entry.classes), 0);
  const placeholder = qs(`#${studio}-trend-placeholder`);
  const isHeatmap = chartType === "heatmap";
  const showTrend = sampleCount > 0;
  if (placeholder) {
    placeholder.hidden = showTrend;
    placeholder.textContent = isHeatmap
      ? "当前还没有可用于热力图的上课记录。"
      : "当前时间范围还没有可用于曲线图的上课记录。";
  }
  ["hours", "classes"].forEach((metric) => {
    const isClasses = metric === "classes";
    const trend = qs(`#${studio}-training-${isClasses ? "classes" : "time"}-trend`);
    const chart = qs(`#${studio}-${isClasses ? "classes" : "time"}-trend-chart`);
    const chartTitle = `${title}${isClasses ? "上课节数" : "训练时间"}${isHeatmap ? "热力图" : ""}`;
    if (trend) trend.hidden = !showTrend;
    setText(`#${studio}-${isClasses ? "classes" : "time"}-trend-title`, chartTitle);
    if (!chart || !showTrend) return;
    if (missingDuration && !isClasses) {
      chart.textContent = "部分课程缺少时长，暂不计算时间趋势。";
      return;
    }
    const records = entries.map((entry) => ({
      ...entry,
      value: isClasses ? entry.classes : entry.minutes / 60,
    }));
    chart.classList.toggle("is-heatmap", chartType === "heatmap");
    chart.classList.toggle("is-compact-line", !isHeatmap);
    if (!records.length) {
      chart.innerHTML = `<p class="empty-state">当前时间范围还没有可用统计。</p>`;
    } else if (chartType === "heatmap") {
      chart.innerHTML = createBalletMonthHeatmap(records, {
        title: chartTitle, month, coverageDate, metric,
      });
    } else {
      const chartWidth = Math.max(420, Math.round(chart.clientWidth || 840));
      const labelInterval = entries.length > 24 ? 6 : 1;
      chart.innerHTML = createLineChart(records, {
        key: "value",
        title: chartTitle,
        unit: isClasses ? "节" : "h",
        formatter: (value) => (isClasses ? `${Math.round(value)}` : value.toFixed(value >= 10 ? 1 : 2).replace(/\.?0+$/, "")),
        yFormatter: (value) => (isClasses ? `${Math.round(value)}` : value.toFixed(1).replace(/\.0$/, "")),
        integerYScale: isClasses,
        stroke: "#c44778",
        width: chartWidth,
        xFormatter,
        labelInterval,
      });
    }
  });
}

function getBalletTrainingAverages(aggregate = {}, completedRecords = null) {
  return trainingAveragesAt(aggregate, completedRecords, balletData.dataAsOf || balletData.sync?.lastSuccessAt);
}

// Count both partial periods and all intervening periods, including those with no classes.
function trainingCalendarSpan(from, through) {
  const start = new Date(utcDayFromDateKey(from));
  const end = new Date(utcDayFromDateKey(through));
  const monday = date => date.getTime() - ((date.getUTCDay() + 6) % 7) * 86400000;
  const monthIndex = date => date.getUTCFullYear() * 12 + date.getUTCMonth();
  return {
    weeks: (monday(end) - monday(start)) / (7 * 86400000) + 1,
    months: monthIndex(end) - monthIndex(start) + 1,
  };
}

function trainingAveragesAt(aggregate, completedRecords, dataAsOf) {
  const validDay = key => {
    const stamp = utcDayFromDateKey(key);
    return Number.isFinite(stamp) && dateKeyFromUtcDay(stamp) === key;
  };
  const through = String(dataAsOf || "").slice(0, 10);
  if (!validDay(through)) return null;
  let dates;
  if (completedRecords) {
    dates = completedRecords.map(record => balletRecordDate(record));
  } else {
    const daily = normalizeBalletTrendEntries(balletData.aggregates?.daily, "day");
    dates = (daily.length ? daily : aggregateBalletRecords("day"))
      .filter(entry => entry.classes > 0 || entry.minutes > 0).map(entry => entry.date);
  }
  const from = dates.filter(date => date <= through && validDay(date)).sort()[0];
  if (!from) return null;
  const { weeks, months } = trainingCalendarSpan(from, through);
  const classes = balletNumber(aggregate.classes);
  const hours = balletNumber(aggregate.minutes) / 60;
  return { from, through, weeks, months, monthlyClasses: classes / months, weeklyClasses: classes / weeks,
    monthlyHours: hours / months, weeklyHours: hours / weeks };
}

function trainingAverageNote({ from, through, weeks, months }) {
  return `${from}—${through} · ${weeks} 个自然周 · ${months} 个自然月（含未上课的周和月）`;
}

function formatTrainingAverage(value, minimumFractionDigits = 0) {
  return Number.isFinite(value)
    ? value.toLocaleString("zh-CN", { minimumFractionDigits, maximumFractionDigits: 1 }) : "—";
}

function renderBalletTrainingAverages(aggregate, period, schoolRecords) {
  const allTime = period === "all";
  const averages = !allTime ? null : schoolRecords
    ? trainingAveragesAt(aggregate, schoolRecords, schoolAccountTime())
    : getBalletTrainingAverages(aggregate, getBalletCompletedTrainingRecords());
  if (averages && aggregate.minutes == null) {
    averages.monthlyHours = null;
    averages.weeklyHours = null;
  }
  qsa(".ballet-training-averages").forEach((node) => { node.hidden = !allTime; });
  const overview = qs(".ballet-training-overview");
  overview?.classList.toggle("is-all-time", allTime);
  ["classes", "hours"].forEach((metric) => {
    const suffix = metric === "classes" ? "Classes" : "Hours";
    setText(`#ballet-training-monthly-${metric}`, formatTrainingAverage(averages?.[`monthly${suffix}`]));
    setText(`#ballet-training-weekly-${metric}`, formatTrainingAverage(averages?.[`weekly${suffix}`]));
  });
  setText("#ballet-training-average-note", averages
    ? trainingAverageNote(averages)
    : "记录日期不足，暂不计算平均值。");
  const note = qs("#ballet-training-average-note");
  if (note) note.hidden = !allTime;
}

function renderBalletManualTraining(aggregate = {}) {
  const allTime = danceStudio === "lijun" && activeBalletPeriod === "all";
  qsa(".ballet-training-manual").forEach((node) => { node.hidden = !allTime; });
  if (!allTime) return;
  const records = getBalletBreakdownRecords(aggregate);
  const originsKnown = records.every((record) => ["manual", "wenda"].includes(record.recordOrigin))
    && (records.length > 0 || balletNumber(aggregate.classes) === 0);
  const manual = records.filter((record) => record.recordOrigin === "manual");
  const minutesKnown = manual.every((record) => record.durationMinutes != null && balletMinutes(record) !== null);
  const minutes = manual.reduce((total, record) => total + (balletMinutes(record) || 0), 0);
  setText("#ballet-training-manual-classes", originsKnown ? manual.length : "—");
  setText("#ballet-training-manual-hours", originsKnown && minutesKnown ? formatBalletHours(minutes) : "—");
}

function renderBalletTraining() {
  const aggregate = getBalletSelectedAggregate();
  const breakdowns = getBalletTrainingBreakdowns(aggregate);
  renderTrainingPanel(aggregate, breakdowns);
}

function renderTrainingPanel(aggregate, breakdowns, school = null) {
  const period = school ? schoolPeriod : activeBalletPeriod;
  const sort = school ? schoolDistributionSort : balletDistributionSort;
  const middle = qs('.ballet-breakdown-section[data-distribution="levels"]');
  const title = school ? "课程名称" : "课程级别";
  middle.querySelector("h3").textContent = title;
  middle.querySelector(".ballet-distribution-sort").setAttribute("aria-label", title + "排序");
  const periodLabel = {
    month: "本月",
    year: "今年",
    all: "全部",
  }[period] || "全部";
  const classes = balletNumber(aggregate.classes);
  const minutes = balletNumber(aggregate.minutes);
  setText("#ballet-training-period", `${periodLabel}累计`);
  setText("#ballet-training-hours", school && aggregate.minutes == null ? "—" : formatBalletHours(minutes));
  setText("#ballet-training-classes", school && !schoolAccountTime() ? "—" : classes);
  renderBalletTrainingAverages(aggregate, period, school?.records);
  renderBalletManualTraining(aggregate);
  [
    ["course-types", aggregate.byCourseType, "courseType", "类"],
    ["levels", breakdowns.levels, "levelDisplay", "项"],
    ["teachers", breakdowns.teachers, "teacher", "位"],
  ].forEach(([name, source, kind, unit]) => {
    const metric = sort[name];
    const items = renderBalletDistribution(`#ballet-${name}`, source, kind, metric);
    setText(`#ballet-${name}-count`, `${items.length} ${unit}`);
    qsa(`[data-ballet-distribution="${name}"]`).forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.balletSort === metric));
    });
  });
  renderBalletTrend(period, school?.trend);
}

function createBalletCalendarIcon(className = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("ballet-membership-calendar-icon");
  if (className) svg.classList.add(className);
  [
    ["rect", { x: "3.5", y: "5.5", width: "17", height: "15", rx: "3" }],
    ["path", { d: "M7.5 3.5v4M16.5 3.5v4M3.5 10h17" }],
    ["path", { d: "M8 14h2M14 14h2M8 17h2M14 17h2" }],
  ].forEach(([tag, attributes]) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    svg.appendChild(node);
  });
  return svg;
}

function balletMembershipDisplayName(card = {}) {
  const rawName = String(card.name || "课程卡").trim();
  const formatted = rawName.replace(/\s*-\s*(?=\d+\s*次$)/, " · ");
  return /^芭蕾/.test(formatted) ? formatted : `芭蕾${formatted}`;
}

function createBalletMembershipItem(card = {}) {
  const article = document.createElement("article");
  article.className = "panel ballet-membership-item";
  const cardStatus = ["expired", "unactivated"].includes(card.cardStatus) ? card.cardStatus : "active";
  const isExpired = cardStatus === "expired";
  const isUnactivated = cardStatus === "unactivated";
  const expiryDate = card.validThrough ? formatDateOnly(card.validThrough) : "";
  const expiryText = isExpired && expiryDate < dateKeyInTimeZone()
    ? `已于 ${expiryDate} 到期`
    : `${isExpired ? "闻道登记有效期至" : "有效至"} ${expiryDate}`;
  article.dataset.cardStatus = cardStatus;

  const ticketStatus = document.createElement("span");
  ticketStatus.className = "status-pill";
  ticketStatus.textContent = isUnactivated ? "未激活" : isExpired ? "已失效" : "使用中";

  const header = document.createElement("header");
  const title = document.createElement("div");
  const name = document.createElement("h3");
  const period = document.createElement("small");
  name.textContent = balletMembershipDisplayName(card);
  period.className = "ballet-membership-period";
  period.textContent = isUnactivated ? "尚未激活" : card.validFrom ? `${formatDateOnly(card.validFrom)} 开卡` : "开卡日期待同步";
  title.className = "ballet-membership-name";
  title.append(name, ticketStatus);
  const validity = document.createElement("span");
  validity.className = "ballet-membership-validity";
  validity.append(
    createBalletCalendarIcon(),
    document.createTextNode(
      isUnactivated ? "激活后生效" : expiryDate ? expiryText : "有效期待同步",
    ),
  );
  const dates = document.createElement("div");
  dates.className = "ballet-membership-dates";
  dates.append(period);
  if (isExpired || isUnactivated || !card.validThrough) dates.append(validity);
  header.append(title, dates);

  const pace = card.pace || {};
  const hasKnownUsage = card.usedClasses !== null
    && card.usedClasses !== undefined
    && card.totalClasses !== null
    && card.totalClasses !== undefined
    && Number.isFinite(Number(card.usedClasses))
    && Number.isFinite(Number(card.totalClasses))
    && Number(card.totalClasses) > 0;
  const usedClasses = hasKnownUsage
    ? Math.max(0, Math.floor(balletNumber(card.usedClasses)))
    : 0;
  const totalClasses = hasKnownUsage
    ? Math.max(0, Math.floor(balletNumber(card.totalClasses)))
    : 0;
  const remainingClasses = Math.max(0, Math.floor(balletNumber(card.remainingClasses)));
  const openDayNumber = Math.max(0, Math.floor(balletNumber(pace.openDayNumber)));
  const validityDays = Math.max(0, Math.floor(balletNumber(pace.validityDays)));
  const usageProgress = totalClasses > 0 ? Math.min(100, (usedClasses / totalClasses) * 100) : 0;
  const validityProgress = validityDays > 0 ? Math.min(100, (openDayNumber / validityDays) * 100) : 0;
  const metrics = document.createElement("div");
  metrics.className = "ballet-membership-metrics";

  const usage = document.createElement("section");
  usage.className = "ballet-membership-usage";
  usage.dataset.tone = "rose";
  const usageLabel = document.createElement("span");
  usageLabel.textContent = "剩余课次";
  const usageValue = document.createElement("div");
  usageValue.className = "ballet-membership-usage-value";
  usageValue.setAttribute(
    "aria-label",
    hasKnownUsage
      ? `剩余 ${remainingClasses} 节，已用 ${usedClasses} / ${totalClasses} 节`
      : `剩余 ${remainingClasses} 节，总次数未提供`,
  );
  const usageCurrent = document.createElement("strong");
  usageCurrent.textContent = String(remainingClasses);
  const usageTotal = document.createElement("b");
  usageTotal.textContent = "节";
  usageValue.append(usageCurrent, usageTotal);
  const usageTrack = document.createElement("div");
  usageTrack.className = "ballet-membership-usage-track";
  usageTrack.setAttribute("role", "progressbar");
  usageTrack.setAttribute("aria-label", "课程卡已使用课次");
  usageTrack.setAttribute("aria-valuemin", "0");
  usageTrack.setAttribute("aria-valuemax", String(totalClasses));
  usageTrack.setAttribute("aria-valuenow", String(usedClasses));
  const usageFill = document.createElement("span");
  usageFill.style.width = `${usageProgress}%`;
  usageFill.style.minWidth = usageProgress > 0 ? "8px" : "0";
  usageTrack.appendChild(usageFill);
  const usageDetail = document.createElement("small");
  usageDetail.textContent = hasKnownUsage ? `已用 ${usedClasses} / ${totalClasses} 节` : "闻道未提供总次数";
  usage.append(usageLabel, usageValue);
  usage.appendChild(usageDetail);
  if (hasKnownUsage) usage.appendChild(usageTrack);

  const validityMetric = document.createElement("section");
  validityMetric.className = "ballet-membership-validity-metric";
  validityMetric.dataset.tone = "rose";
  const validityCopy = document.createElement("div");
  validityCopy.className = "ballet-membership-validity-copy";
  const validityLabel = document.createElement("span");
  validityLabel.textContent = isExpired || isUnactivated ? "有效状态" : "有效至";
  const validityValue = document.createElement("div");
  validityValue.className = "ballet-membership-day-value";
  if (isUnactivated) {
    const pending = document.createElement("b");
    pending.textContent = "未激活";
    validityValue.appendChild(pending);
  } else if (isExpired) {
    const expired = document.createElement("b");
    expired.textContent = "已失效";
    validityValue.appendChild(expired);
  } else if (card.validThrough) {
    const expiry = document.createElement("strong");
    expiry.className = "ballet-membership-expiry-date";
    expiry.textContent = String(card.validThrough).slice(0, 10);
    validityValue.appendChild(expiry);
  } else {
    const unopened = document.createElement("b");
    unopened.textContent = "待同步";
    validityValue.appendChild(unopened);
  }
  const validityDetail = document.createElement("small");
  validityDetail.textContent = isUnactivated ? "激活后开始计算有效期" : isExpired
    ? (expiryDate ? expiryText : "到期日期待同步")
    : validityDays > 0 ? `第 ${openDayNumber} / ${validityDays} 天` : "有效期尚未提供";
  validityCopy.append(validityLabel, validityValue, validityDetail);
  validityMetric.appendChild(validityCopy);
  if (!isExpired && !isUnactivated && validityDays > 0) {
    const validityTrack = document.createElement("div");
    validityTrack.className = "ballet-membership-validity-track";
    validityTrack.setAttribute("role", "progressbar");
    validityTrack.setAttribute("aria-label", "课程卡有效期进度");
    validityTrack.setAttribute("aria-valuemin", "0");
    validityTrack.setAttribute("aria-valuemax", String(validityDays));
    validityTrack.setAttribute("aria-valuenow", String(Math.min(openDayNumber, validityDays)));
    const validityFill = document.createElement("span");
    validityFill.style.width = `${validityProgress}%`;
    validityTrack.appendChild(validityFill);
    validityMetric.appendChild(validityTrack);
  }
  metrics.append(usage, validityMetric);

  const verdict = document.createElement("div");
  verdict.className = "ballet-membership-verdict";
  const verdictBody = document.createElement("div");
  verdictBody.className = "ballet-membership-verdict-body";
  const verdictLabel = document.createElement("span");
  verdictLabel.className = "ballet-membership-verdict-label";
  verdictLabel.textContent = isExpired || isUnactivated ? "卡片状态" : "使用计划";
  verdictBody.appendChild(verdictLabel);
  const verdictTitle = document.createElement("strong");
  const verdictCopy = document.createElement("p");
  const plannedRate = Math.max(0, Math.floor(balletNumber(pace.recommendedWholeClassesPerWeek)));
  if (isUnactivated) {
    verdict.dataset.state = "plan";
    verdictTitle.textContent = "课程卡尚未激活";
    verdictCopy.textContent = "激活后再计算有效期进度与上课节奏。";
  } else if (isExpired) {
    verdict.dataset.state = "attention";
    verdictTitle.textContent = "课程卡已失效";
    verdictCopy.textContent = remainingClasses
      ? `失效时显示剩余 ${remainingClasses} 节；总次数未提供。`
      : "作为历史课程卡保留展示。";
  } else if (!remainingClasses) {
    verdict.dataset.state = "success";
    verdictTitle.textContent = "课程卡课次已用完";
    verdictCopy.textContent = "当前没有剩余课次需要安排。";
  } else if (balletNumber(pace.remainingDays) <= 0) {
    verdict.dataset.state = "attention";
    verdictTitle.textContent = "课程卡已到期";
    verdictCopy.textContent = `到期时仍剩 ${remainingClasses} 节。`;
  } else {
    verdict.dataset.state = "plan";
    verdictTitle.textContent = `预计 ${formatDateOnly(pace.plannedFinishDate)} 用完`;
    verdictCopy.textContent = `每周 ${plannedRate} 节 · 比到期提前 ${Math.floor(balletNumber(pace.plannedBufferDays))} 天`;
    if (pace.sampleSufficient && Number.isFinite(Number(pace.observedClassesPerWeek))) {
      const observed = document.createElement("p");
      const observedRate = balletNumber(pace.observedClassesPerWeek).toFixed(1);
      observed.textContent = pace.observedCanFinish
        ? `开卡后实际 ${observedRate} 节/周，按此预计 ${formatDateOnly(pace.observedFinishDate)} 用完。`
        : `开卡后实际 ${observedRate} 节/周，到期预计约剩 ${Math.floor(balletNumber(pace.observedProjectedRemainingAtExpiry))} 节。`;
      verdictBody.append(verdictTitle, verdictCopy, observed);
      verdict.appendChild(verdictBody);
      article.append(header, metrics, verdict);
      return article;
    }
  }
  verdictBody.append(verdictTitle, verdictCopy);
  verdict.appendChild(verdictBody);
  article.append(header, metrics, verdict);
  return article;
}

function balletMembershipCardPriority(card = {}) {
  return card.cardStatus === "expired" ? 2 : card.cardStatus === "unactivated" ? 1 : 0;
}

function balletMembershipCardKey(card = {}) {
  return [card.name, card.validFrom, card.validThrough, card.totalClasses]
    .map((value) => String(value ?? ""))
    .join("|");
}

function updateBalletMembershipCarousel(index = 0, cardCount = 0) {
  const select = qs("#ballet-membership-select");
  const safeIndex = Math.max(0, Math.min(Math.floor(balletNumber(index)), Math.max(0, cardCount - 1)));
  if (!select) return;
  select.value = String(safeIndex);
  selectedMembershipKeys[select.dataset.studio] = select.options[safeIndex]?.dataset.cardKey || "";
  qsa("#ballet-membership-list .ballet-membership-item").forEach((item, i) => {
    item.inert = i !== safeIndex;
  });
  qsa("[data-membership-index]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.membershipIndex) === safeIndex));
  });
}

function getBalletMembershipCarouselIndex(container) {
  if (!container) return 0;
  const cards = [...container.querySelectorAll(".ballet-membership-item")];
  const firstOffset = cards[0]?.offsetLeft || 0;
  return cards.reduce((nearestIndex, card, index) => (
    Math.abs((card.offsetLeft - firstOffset) - container.scrollLeft)
      < Math.abs((cards[nearestIndex].offsetLeft - firstOffset) - container.scrollLeft)
      ? index
      : nearestIndex
  ), 0);
}

function scrollBalletMembershipTo(index) {
  const container = qs("#ballet-membership-list");
  const cards = container ? [...container.querySelectorAll(".ballet-membership-item")] : [];
  if (!container || !cards.length) return;
  const safeIndex = Math.max(0, Math.min(Math.floor(balletNumber(index)), cards.length - 1));
  container.scrollTo({
    left: cards[safeIndex].offsetLeft - cards[0].offsetLeft,
    behavior: "auto",
  });
  updateBalletMembershipCarousel(safeIndex, cards.length);
}

function renderBalletMembership() {
  const cards = Array.isArray(balletData.membership?.cards) ? balletData.membership.cards : [];
  renderMembershipCarousel(cards.map(card => ({
    card,
    key: balletMembershipCardKey(card),
    name: balletMembershipDisplayName(card),
    priority: balletMembershipCardPriority(card),
    state: card.cardStatus || "active",
    status: card.cardStatus === "unactivated" ? "未激活" : card.cardStatus === "expired" ? "已失效" : "使用中",
    note: card.cardStatus === "unactivated" ? "激活后生效" : card.cardStatus === "expired"
      ? "历史课程卡" : `剩余 ${balletNumber(card.remainingClasses)} 节${card.validThrough ? ` · ${String(card.validThrough).slice(0, 10)} 到期` : ""}`,
  })), "lijun", createBalletMembershipItem);
}

function createSchoolMembershipItem(card, entry) {
  const item = document.createElement("article");
  item.className = "ballet-membership-item school-pass";
  const ratio = Math.min(100, 100 * Math.max(0, card.remaining) / Math.max(1, card.total));
  item.innerHTML = `<header>
    <div class="ballet-membership-name"><h3>${escapeHtml(entry.name)}</h3>
      <span class="ballet-card-option-status" data-state="${entry.state}">${entry.status}</span>
    </div>
  </header>
  <div class="ballet-membership-metrics">
    <section><span>剩余课时</span><div class="ballet-membership-usage-value"><strong>${card.remaining}</strong><b>课时</b></div></section>
    <section><span>总课时</span><div class="ballet-membership-usage-value"><strong>${card.total}</strong><b>课时</b></div></section>
  </div>
  <div class="school-pass-balance">
    <div class="dance-detail"><span>课时余额</span><b>${card.remaining} / ${card.total} 课时</b></div>
    <progress aria-label="剩余课时" value="${ratio}" max="100"></progress>
  </div>`;
  return item;
}

function renderSchoolMembership() {
  const cards = (yiruiyunData?.packages || []).map(card => {
    const unopened = /未开卡|未激活/.test(card.name);
    const used = card.remaining === 0;
    return {
      card,
      key: JSON.stringify([card.name, card.total]),
      name: card.name,
      priority: used ? 2 : unopened ? 1 : 0,
      state: used ? "depleted" : unopened ? "unactivated" : "balance",
      status: used ? "已用完" : unopened ? "未开卡" : "有余额",
      note: `剩余 ${card.remaining} / ${card.total} 课时`,
    };
  });
  renderMembershipCarousel(cards, "yiruiyun", createSchoolMembershipItem);
}

function renderMembershipCarousel(cards, studio, createItem) {
  const container = qs("#ballet-membership-list");
  const membershipCard = container?.closest(".ballet-membership-card");
  const types = qs("#ballet-membership-types");
  const typeList = qs("#ballet-membership-select");
  if (!container || !typeList) return;
  const school = studio === "yiruiyun";
  typeList.dataset.studio = studio;
  setText("#membership-picker-label", school ? "切换课时包" : "切换课程卡");
  setText(".ballet-card-picker-popover > p", school ? "我的课时包" : "我的课程卡");
  qs("#ballet-card-options").setAttribute("aria-label", school ? "选择课时包" : "选择课程卡");
  container.setAttribute("aria-label", school ? "课时包详情，可通过标题栏切换或左右滑动" : "课程卡详情，可通过标题栏选择会员卡，也可左右滑动");
  container.onscroll = null;
  container.onkeydown = null;
  container.replaceChildren();
  typeList.replaceChildren();
  const options = qs("#ballet-card-options");
  options?.replaceChildren();
  setText("#ballet-card-picker-count", cards.length);
  membershipCard?.classList.remove("has-carousel");
  membershipCard?.classList.toggle("has-card-types", cards.length > 0);
  if (!cards.length) {
    if (school) container.textContent = schoolAccountTime() ? "暂无课时包" : "等待同步";
    else container.appendChild(emptyTemplate.content.cloneNode(true));
    container.removeAttribute("tabindex");
    if (types) types.hidden = true;
    selectedMembershipKeys[studio] = "";
    return;
  }
  const orderedCards = [...cards].sort((left, right) => left.priority - right.priority);
  const items = orderedCards.map((entry, index) => {
    const item = createItem(entry.card, entry);
    item.setAttribute("role", "group");
    item.setAttribute("aria-roledescription", "幻灯片");
    item.setAttribute("aria-label", `${index + 1} / ${orderedCards.length}，${entry.name}`);
    return item;
  });
  container.append(...items);
  if (orderedCards.length > 1) container.setAttribute("tabindex", "0");
  else container.removeAttribute("tabindex");
  membershipCard?.classList.toggle("has-carousel", orderedCards.length > 1);
  if (types) types.hidden = false;
  orderedCards.forEach((entry, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.dataset.cardKey = entry.key;
    option.textContent = entry.state === "active" ? entry.name : `${entry.name}（${entry.status}）`;
    typeList.appendChild(option);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ballet-card-option";
    button.dataset.membershipIndex = index;
    button.setAttribute("aria-controls", "ballet-membership-list");
    const label = document.createElement("strong");
    label.textContent = entry.name;
    const status = document.createElement("span");
    status.className = "ballet-card-option-status";
    status.dataset.state = entry.state;
    status.textContent = entry.status;
    const note = document.createElement("small");
    note.textContent = entry.note;
    button.append(label, status, note);
    button.onclick = () => {
      scrollBalletMembershipTo(index);
      const picker = qs("#ballet-card-picker");
      if (picker) picker.open = false;
      picker?.querySelector("summary")?.focus();
    };
    options?.appendChild(button);
  });
  const selectedIndex = Math.max(0, orderedCards.findIndex(entry => entry.key === selectedMembershipKeys[studio]));
  container.scrollLeft = items[selectedIndex].offsetLeft - items[0].offsetLeft;
  container.onkeydown = (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = getBalletMembershipCarouselIndex(container);
    scrollBalletMembershipTo(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
  };
  typeList.onchange = () => scrollBalletMembershipTo(Number(typeList.value));
  let scrollFrame = 0;
  container.onscroll = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      if (container.firstElementChild !== items[0] || !container.clientWidth) return;
      const currentIndex = getBalletMembershipCarouselIndex(container);
      updateBalletMembershipCarousel(currentIndex, orderedCards.length);
    });
  };
  updateBalletMembershipCarousel(selectedIndex, orderedCards.length);
}

function balletTrainingCompletedAt(record = {}) {
  const date = balletRecordDate(record);
  const endTime = String(record.endTime || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(endTime)) {
    return Number.NaN;
  }
  return Date.parse(`${date}T${endTime}:00+08:00`);
}

function balletTrainingCutoff(requestedCutoff) {
  const sourceCutoff = Date.parse(String(balletData.dataAsOf || balletData.sync?.lastSuccessAt || ""));
  return Math.min(sourceCutoff, Number(requestedCutoff));
}

function hasBalletAttendance(record) {
  const status = String(record.attendanceStatus || record.status || "").trim().toLowerCase();
  return ["attended", "completed", "已上完", "已完成"].includes(status);
}

function getBalletCompletedTrainingRecords(requestedCutoff = Date.now()) {
  const cutoff = balletTrainingCutoff(requestedCutoff);
  if (!Number.isFinite(cutoff)) return [];
  return (Array.isArray(balletData.records) ? balletData.records : []).filter((record) => {
    const completedAt = balletTrainingCompletedAt(record);
    return hasBalletAttendance(record) && Number.isFinite(completedAt) && completedAt <= cutoff;
  });
}

// Wenda moves a class from bookings into attendance at check-in, before it ends.
function balletAttendancePhase(record, now = Date.now()) {
  if (!hasBalletAttendance(record)) return null;
  const end = balletTrainingCompletedAt(record);
  const start = Date.parse(`${balletRecordDate(record)}T${balletStartTime(record)}:00+08:00`);
  const cutoff = balletTrainingCutoff(now);
  if (!(start < end) || !Number.isFinite(cutoff)) return null;
  if (end <= cutoff) return { key: "attended", label: "已上完" };
  if (end <= now) return { key: "past", label: "已结束" };
  if (start <= now) return { key: "ongoing", label: "上课中", next: end };
  return { key: "booked", label: "已签到", next: start };
}

const BALLET_ACHIEVEMENT_TIERS = [10, 20, 50, 100, 200];
const BALLET_ACHIEVEMENT_LEVELS = ["L1", "L1.5", "L2", "L3", "L4"];
const BALLET_ACHIEVEMENT_TOTALS = [
  { key: "training-total", title: "总", emblem: "swan", isTotal: true },
  { key: "ballet-total", title: "芭蕾总", emblem: "studio", isTotal: true },
];
const BALLET_ACHIEVEMENT_TRACKS = [
  { key: "soft-open", title: "软开", emblem: "ribbon" },
  ...BALLET_ACHIEVEMENT_LEVELS.map((level) => ({ key: level, title: level, emblem: level })),
  { key: "conditioning", title: "肌肉素质", emblem: "strength" },
  { key: "dance-pose", title: "舞姿", emblem: "pose" },
  { key: "technique", title: "技术技巧", emblem: "technique" },
];
const BALLET_ACHIEVEMENT_REWARD = { track: "soft-open", target: 100, label: "一件 lululemon" };
const BALLET_ACHIEVEMENT_SKILLS = [
  { title: "横叉", emblem: "side-split", completedOn: null },
  { title: "竖叉", emblem: "front-split", completedOn: null },
];
const BALLET_ACHIEVEMENT_STORAGE = "maxnow:ballet-achievement:";
const balletAchievementPreferences = new Map();
let balletAchievementResizeObserver;

function getBalletAchievementPreference(key) {
  if (balletAchievementPreferences.has(key)) return balletAchievementPreferences.get(key);
  try {
    return localStorage.getItem(BALLET_ACHIEVEMENT_STORAGE + key);
  } catch {
    return null;
  }
}

function setBalletAchievementPreference(key, value) {
  try {
    localStorage.setItem(BALLET_ACHIEVEMENT_STORAGE + key, value);
    balletAchievementPreferences.delete(key);
  } catch {
    balletAchievementPreferences.set(key, value);
    const notice = qs("#ballet-achievement-notice");
    notice.textContent = "浏览器无法保存成就记录，本次更改将在关闭页面后丢失。";
    notice.hidden = false;
  }
}

function getBalletAchievementTrack(record) {
  const title = String(balletCourseName(record)).normalize("NFKC").trim().replace(/\s+/g, " ");
  const type = BALLET_COURSE_TYPE_LABELS[record.courseType] || record.courseType;
  if (/舞姿/u.test(title)) return { key: "dance-pose" };
  if (type === "软开" || /软开|柔韧|前后腿|横叉|竖叉/u.test(title)) return { key: "soft-open" };
  if (type === "肌肉素质" || /肌肉素质|体能|力量/u.test(title)) return { key: "conditioning" };
  const recordedLevel = normalizeBalletLevel(record.level);
  const nameLevel = normalizeBalletLevel(title.match(/L(?:1\.5|[1-5])(?![.\d])/i)?.[0]);
  const level = recordedLevel && recordedLevel !== "无级别" ? recordedLevel : nameLevel;
  if (level === "L5") return null;
  if (type === "技术技巧" || /技术技巧|足尖|技巧专项/u.test(title)) return { key: "technique" };
  if ((type === "芭蕾" || /芭蕾/u.test(title)) && BALLET_ACHIEVEMENT_LEVELS.includes(level)) return { key: level };
  if (!title || title === "未命名课程") return null;
  return { key: `course:${title}`, title, emblem: "studio" };
}

function getBalletAchievementProgress(records, metric, historyAvailable) {
  const minutesPerHour = 60;
  const unitsPerTier = metric === "hours" ? minutesPerHour : 1;
  let value = 0;
  const milestones = [];
  for (const record of records) {
    value += metric === "hours" ? (balletMinutes(record) ?? 0) : 1;
    while (milestones.length < BALLET_ACHIEVEMENT_TIERS.length &&
           value >= BALLET_ACHIEVEMENT_TIERS[milestones.length] * unitsPerTier) {
      milestones.push({ tier: BALLET_ACHIEVEMENT_TIERS[milestones.length], date: balletRecordDate(record) });
    }
  }
  return {
    count: historyAvailable ? value / unitsPerTier : null,
    reached: milestones.at(-1)?.tier,
    next: BALLET_ACHIEVEMENT_TIERS[milestones.length],
    milestones,
  };
}

function getBalletAchievementCards(records, historyAvailable) {
  const [trainingTotal, balletTotal] = BALLET_ACHIEVEMENT_TOTALS.map((track) => ({ ...track, records: [] }));
  const tracks = new Map(BALLET_ACHIEVEMENT_TRACKS.map((track) => [track.key, { ...track, records: [] }]));
  const ordered = records.slice().sort((left, right) => balletTrainingCompletedAt(left) - balletTrainingCompletedAt(right));
  for (const record of ordered) {
    trainingTotal.records.push(record);
    const track = getBalletAchievementTrack(record);
    if (!track) continue;
    if (BALLET_ACHIEVEMENT_LEVELS.includes(track.key)) balletTotal.records.push(record);
    if (!tracks.has(track.key)) tracks.set(track.key, { ...track, records: [] });
    tracks.get(track.key).records.push(record);
  }
  const orderedTracks = [...tracks.values()].sort((left, right) => right.records.length - left.records.length);
  return [trainingTotal, balletTotal, ...orderedTracks].flatMap(({ key, title, emblem, isTotal, records: trackRecords }) =>
    ["classes", "hours"].map((metric) => ({
      key, metric, emblem,
      title: `${title}${isTotal ? "" : " · "}${metric === "hours" ? "课时" : "节数"}`,
      ...getBalletAchievementProgress(trackRecords, metric, historyAvailable),
    })),
  );
}

function createBalletAchievementArt(emblem, metric) {
  const name = emblem.toLowerCase().replace(".", "-");
  const suffix = metric === "hours" ? "-hours" : "";
  return `<span class="ballet-achievement-art"><img src="./assets/ballet/achievement-pixel-${name}${suffix}.webp?v=2" alt="" width="380" height="252" loading="lazy" decoding="async"></span>`;
}

function createBalletAchievementFaces(key, title, front, back, flipped) {
  const escapedTitle = escapeHtml(title);
  return `<button type="button" class="ballet-achievement-flip" data-achievement-flip="${escapeHtml(key)}" aria-expanded="${flipped}" aria-label="${escapedTitle}达成日期"></button>
    <div class="ballet-achievement-front"${flipped ? ' aria-hidden="true" inert' : ""}>${front}</div>
    <div class="ballet-achievement-back"${flipped ? "" : " hidden"}><h4>${escapedTitle}</h4>${back}</div>`;
}

function createBalletAchievementCard(card, flippedCards) {
  const { key, title, metric, reached, next, count, milestones } = card;
  const flipKey = `${metric}:${key}`;
  const unit = metric === "hours" ? "小时" : "节";
  const formatValue = (value) => value.toLocaleString("zh-CN", { maximumFractionDigits: 2 });
  const current = reached ? `${reached} ${unit}` : "待点亮";
  const progress = count === null
    ? "<strong>—</strong><span>等待训练记录</span>"
    : next
      ? `<strong class="ballet-achievement-remaining">还差 ${formatValue(next - count)} ${unit}达到下一个级别</strong>`
      : `<strong>${formatValue(count)} ${unit}</strong><span>最高档</span>`;
  const reward = BALLET_ACHIEVEMENT_REWARD;
  const rewardSetting = `reward:${reward.track}:${reward.target}`;
  const rewardUnlocked = metric === "classes" && key === reward.track && reached >= reward.target;
  const rewardClaimed = rewardUnlocked && getBalletAchievementPreference(rewardSetting) === "true";
  const escapedTitle = escapeHtml(title);
  const front = `<header>${createBalletAchievementArt(card.emblem, metric)}<h4>${escapedTitle}</h4><span class="ballet-achievement-rank">${current}</span></header>
    <div class="ballet-achievement-progress-line">${progress}</div>
    <div class="ballet-achievement-control">${count === null ? "" : `<progress aria-label="${escapedTitle}进度" value="${Math.min(count, next ?? reached)}" max="${next ?? reached}"></progress>`}</div>
    ${rewardUnlocked ? `<div class="ballet-achievement-reward"><p>100 节奖励 · ${escapeHtml(reward.label)}</p>
      <div class="ballet-achievement-actions"><label><input type="checkbox" data-achievement-setting="${rewardSetting}" aria-label="${escapedTitle} ${reward.target} 节奖励已领取"${rewardClaimed ? " checked" : ""}> 已领取</label></div></div>` : ""}`;
  const back = milestones.length
    ? `<dl>${milestones.slice().reverse().map(({ tier, date }) =>
        `<div><dt>${tier} ${unit}</dt><dd><time datetime="${date}">${date}</time></dd></div>`).join("")}</dl>`
    : `<p>${count === null ? "等待训练记录" : "尚未达到首档"}</p>`;
  return `<article class="ballet-achievement-card" data-course-achievement="${escapeHtml(flipKey)}" data-emblem="${card.emblem}" data-tier="${reached ?? 10}" data-unlocked="${Boolean(reached)}">
    ${createBalletAchievementFaces(flipKey, title, front, back, flippedCards.has(flipKey))}
  </article>`;
}

function createBalletAchievementSkill({ title, emblem, completedOn, reached }, flippedCards) {
  const completed = Boolean(completedOn);
  const front = `<header>${createBalletAchievementArt(emblem)}<h4>${title}</h4><span class="ballet-achievement-rank">${completed ? "已达成" : "待达成"}</span></header>
    <div class="ballet-achievement-progress-line"><strong>动作成就</strong></div>`;
  const back = completed ? `<p><time datetime="${completedOn}">${completedOn}</time></p>` : "<p>待达成</p>";
  return `<article class="ballet-achievement-card" data-emblem="${emblem}" data-tier="${reached ?? 10}" data-skill="true" data-unlocked="${completed}">
    ${createBalletAchievementFaces(emblem, title, front, back, flippedCards.has(emblem))}
  </article>`;
}

function layoutBalletAchievements(grid) {
  if (!grid.clientWidth) return;
  const styles = getComputedStyle(grid);
  const gap = parseFloat(styles.columnGap);
  const cardWidth = parseFloat(styles.getPropertyValue("--ballet-achievement-card-width"));
  if (!Number.isFinite(gap) || !Number.isFinite(cardWidth)) return;
  const columns = Math.min(grid.childElementCount, Math.max(2, Math.round((grid.clientWidth + gap) / (cardWidth + gap))));
  const previewCount = Math.ceil(6 / columns) * columns;
  if (grid.style.getPropertyValue("--ballet-achievement-columns") !== String(columns)) {
    grid.style.setProperty("--ballet-achievement-columns", columns);
  }
  [...grid.children].forEach((card, index) => card.toggleAttribute("data-preview-hidden", index >= previewCount));
  qs("#ballet-achievement-toggle").hidden = previewCount >= grid.childElementCount;

  const labels = [...grid.querySelectorAll(".ballet-achievement-remaining")];
  // Layout widths exclude transforms, even when the browser enforces a minimum font size.
  const scales = labels.map((label) => {
    const available = label.parentElement.clientWidth;
    const width = label.offsetWidth;
    return available && width >= available ? (available - 2) / width : 1;
  });
  labels.forEach((label, index) => {
    label.style.scale = scales[index] < 1 ? String(scales[index]) : "";
  });
}

function flipBalletAchievementCard(button) {
  const card = button.closest(".ballet-achievement-card");
  if (card.hasAttribute("data-turning")) return;
  const front = card.querySelector(".ballet-achievement-front");
  const back = card.querySelector(".ballet-achievement-back");
  const flipped = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(flipped));
  const showFace = () => {
    front.inert = flipped;
    front.setAttribute("aria-hidden", String(flipped));
    back.hidden = !flipped;
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showFace();
    return;
  }

  // Switch faces at the edge so the card frame turns with its contents.
  card.setAttribute("data-turning", "");
  const perspective = "perspective(700px)";
  const flat = { transform: `${perspective} rotateY(0deg)` };
  const angle = flipped ? 90 : -90;
  const turn = card.animate([flat, { transform: `${perspective} rotateY(${angle}deg)` }],
    { duration: 150, easing: "ease-in", fill: "forwards" });
  turn.onfinish = () => {
    showFace();
    if (card.isConnected) {
      const reveal = card.animate([{ transform: `${perspective} rotateY(${-angle}deg)` }, flat],
        { duration: 150, easing: "ease-out" });
      reveal.onfinish = () => card.removeAttribute("data-turning");
    }
    turn.cancel();
  };
}

function renderBalletAchievements(schoolRecords = null) {
  const panel = qs(".ballet-achievements-panel");
  if (!panel) return;
  const focus = document.activeElement;
  const focusAttribute = focus?.hasAttribute("data-achievement-flip") ? "data-achievement-flip" : "data-achievement-setting";
  const focusKey = panel.contains(focus) ? focus.getAttribute(focusAttribute) : null;
  const flippedCards = new Set([...panel.querySelectorAll('[data-achievement-flip][aria-expanded="true"]')]
    .map((button) => button.dataset.achievementFlip));
  const historyAvailable = Array.isArray(balletData.records) &&
    Number.isFinite(Date.parse(String(balletData.dataAsOf || balletData.sync?.lastSuccessAt || "")));
  setText("#ballet-achievements-title", schoolRecords ? "怡睿韵成就" : "芭蕾成就");
  const cards = schoolRecords ? schoolAchievements(schoolRecords)
    : getBalletAchievementCards(getBalletCompletedTrainingRecords(), historyAvailable);
  const skills = (schoolRecords ? [] : BALLET_ACHIEVEMENT_SKILLS).map((skill) => ({
    ...skill,
    reached: skill.completedOn ? BALLET_ACHIEVEMENT_TIERS.at(-1) : undefined,
  }));
  const achievements = [...cards, ...skills].sort((left, right) => (right.reached ?? 0) - (left.reached ?? 0));
  const grid = qs("#ballet-achievement-highlights");
  grid.innerHTML = achievements.map((card) => card.metric
    ? createBalletAchievementCard(card, flippedCards)
    : createBalletAchievementSkill(card, flippedCards)).join("");
  layoutBalletAchievements(grid);
  if (!balletAchievementResizeObserver) {
    balletAchievementResizeObserver = new ResizeObserver(() => layoutBalletAchievements(grid));
  }
  balletAchievementResizeObserver.disconnect();
  balletAchievementResizeObserver.observe(grid);
  grid.querySelectorAll(".ballet-achievement-remaining").forEach((label) => {
    balletAchievementResizeObserver.observe(label);
  });
  const unlocked = achievements.filter((card) => card.reached).length;
  setText("#ballet-achievement-count", `已点亮 ${unlocked} / ${achievements.length}`);
  const toggle = qs("#ballet-achievement-toggle");
  toggle.onclick = () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "收起成就" : "全部成就";
    panel.dataset.expanded = String(expanded);
  };
  if (focusKey) {
    panel.querySelector(`[${focusAttribute}="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  }
  grid.onclick = (event) => {
    const button = event.target.closest("[data-achievement-flip]");
    if (button) flipBalletAchievementCard(button);
  };
  panel.onchange = (event) => {
    const input = event.target.closest("input[data-achievement-setting]");
    if (!input) return;
    setBalletAchievementPreference(input.dataset.achievementSetting, String(input.checked));
  };
}

function getBalletFavoriteCourse(records = []) {
  const courses = new Map();
  records.forEach((record) => {
    const label = balletCourseName(record);
    if (!label) return;
    const key = label.replace(/\s+/g, " ").trim().toLocaleLowerCase("zh-CN");
    const completedAt = balletTrainingCompletedAt(record);
    const current = courses.get(key) || { label, classes: 0, latestCompletedAt: 0 };
    current.classes += 1;
    if (completedAt >= current.latestCompletedAt) {
      current.label = label;
      current.latestCompletedAt = completedAt;
    }
    courses.set(key, current);
  });
  return [...courses.values()].sort(
    (left, right) =>
      right.classes - left.classes
      || right.latestCompletedAt - left.latestCompletedAt
      || left.label.localeCompare(right.label, "zh-CN"),
  )[0] || null;
}

function getBalletFavoriteTeacher(records = []) {
  return getBalletFavoriteCourse(records.map((record) => ({
    ...record, courseName: balletTeacher(record),
  })).filter((record) => record.courseName));
}

function summarizeBalletTraining(records = []) {
  return {
    classes: records.length,
    minutes: records.reduce((total, record) => total + (balletMinutes(record) || 0), 0),
    favorite: getBalletFavoriteCourse(records),
    teacher: getBalletFavoriteTeacher(records),
  };
}

function setBalletFavoriteCourse(valueSelector, metaSelector, favorite) {
  setText(valueSelector, favorite?.label || "暂无");
  setText(metaSelector, favorite ? `已上 ${favorite.classes} 次` : "暂无已上完课程");
}

function renderBalletWeek() {
  renderTrainingSummary(balletData.week || {}, getBalletCompletedTrainingRecords());
}

function renderTrainingSummary(week, completedRecords, school = false) {
  const start = String(week.weekStart || "");
  const end = String(week.weekEnd || "");
  setText(
    "#ballet-week-range",
    start && end ? `${Number(start.slice(5, 7))}/${Number(start.slice(8, 10))}–${Number(end.slice(5, 7))}/${Number(end.slice(8, 10))}` : "本周",
  );
  const weekRecords = start && end
    ? completedRecords.filter((record) => {
        const date = balletRecordDate(record);
        return date >= start && date <= end;
      })
    : [];
  const weekSummary = summarizeBalletTraining(weekRecords);
  const totalSummary = summarizeBalletTraining(completedRecords);
  setText("#ballet-total-classes", `${totalSummary.classes} 次`);
  setText("#ballet-total-hours", `${formatBalletHours(totalSummary.minutes)} 小时`);
  setBalletFavoriteCourse("#ballet-total-favorite", "#ballet-total-favorite-meta", totalSummary.favorite);
  [["week", weekSummary], ["total", totalSummary]].forEach(([period, summary]) => {
    setBalletFavoriteCourse(`#ballet-${period}-teacher`, `#ballet-${period}-teacher-meta`, summary.teacher);
  });
  setText("#ballet-week-classes", `${weekSummary.classes} 次`);
  setText("#ballet-week-hours", `${formatBalletHours(weekSummary.minutes)} 小时`);
  setBalletFavoriteCourse(
    "#ballet-week-favorite",
    "#ballet-week-favorite-meta",
    weekSummary.favorite,
  );
  const averages = school ? trainingAveragesAt(totalSummary, completedRecords, schoolAccountTime())
    : getBalletTrainingAverages(totalSummary, completedRecords);
  setText("#ballet-overview-weekly-classes", formatTrainingAverage(averages?.weeklyClasses, 1));
  setText("#ballet-overview-weekly-hours", formatTrainingAverage(averages?.weeklyHours, 1));
  setText("#ballet-overview-monthly-classes", formatTrainingAverage(averages?.monthlyClasses, 1));
  setText("#ballet-overview-monthly-hours", formatTrainingAverage(averages?.monthlyHours, 1));
  setText("#ballet-overview-average-note", averages
    ? trainingAverageNote(averages)
    : "暂无有效训练区间");
  if (school) {
    setText("#ballet-total-hours", danceDuration(completedRecords));
    setText("#ballet-week-hours", danceDuration(weekRecords));
    if (completedRecords.some(r => balletMinutes(r) == null)) {
      setText("#ballet-overview-weekly-hours", "—");
      setText("#ballet-overview-monthly-hours", "—");
    }
  }
}

function normalizeBalletLevel(value) {
  const key = String(value || "").trim().toLowerCase();
  return BALLET_LEVEL_LABELS[key] || "";
}

function getBalletPromotionLevelState(balletRecords, currentLevel) {
  const levelRecords = balletRecords.filter(
    (record) => normalizeBalletLevel(record.level) === currentLevel,
  );
  const completed = levelRecords.length;
  const rule = BALLET_PROMOTION_RULES[currentLevel] || BALLET_PROMOTION_RULES.L1;
  const anchorValue = String(
    balletData.dataAsOf || balletData.sync?.lastSuccessAt || new Date().toISOString(),
  ).slice(0, 10);
  const anchor = Date.parse(`${anchorValue}T23:59:59+08:00`);
  const datedRecords = levelRecords
    .map((record) => Date.parse(`${balletRecordDate(record)}T12:00:00+08:00`))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  const firstAt = datedRecords[0];
  const observationDays = Number.isFinite(firstAt) && Number.isFinite(anchor)
    ? Math.min(28, Math.max(1, Math.floor((anchor - firstAt) / 86400000) + 1))
    : 0;
  const recentStart = Number.isFinite(anchor) ? anchor - 27 * 86400000 : Number.NaN;
  const recentClasses = datedRecords.filter(
    (timestamp) => !Number.isFinite(recentStart) || timestamp >= recentStart,
  ).length;
  const weeklyRate = observationDays > 0 ? (recentClasses / observationDays) * 7 : 0;
  const sampleSufficient = observationDays >= 21;
  const hasMetRegularTarget = datedRecords.some((timestamp, index, allDates) => {
    if (index + 1 < rule.regular) return false;
    const historicalFirstAt = allDates[0];
    const historicalObservationDays = Math.min(
      28,
      Math.max(1, Math.floor((timestamp - historicalFirstAt) / 86400000) + 1),
    );
    if (historicalObservationDays < 21) return false;
    const historicalRecentStart = timestamp - 27 * 86400000;
    const historicalRecentClasses = allDates
      .slice(0, index + 1)
      .filter((historicalTimestamp) => historicalTimestamp >= historicalRecentStart)
      .length;
    return (historicalRecentClasses / historicalObservationDays) * 7 >= 2;
  });
  const isRegular = hasMetRegularTarget || (sampleSufficient && weeklyRate >= 2);
  const target = isRegular ? rule.regular : rule.intermittent;
  return {
    currentLevel,
    nextLevel: rule.next,
    completed,
    target,
    remaining: Math.max(0, target - completed),
    regularTarget: rule.regular,
    intermittentTarget: rule.intermittent,
    sampleSufficient,
    isRegular,
    isFinal: !rule.next,
  };
}

function getBalletPromotionState(records) {
  const balletRecords = records.filter(
    (record) =>
      String(record.courseType || "").toLowerCase() === "ballet" &&
      BALLET_PROMOTION_RULES[normalizeBalletLevel(record.level)],
  );
  const recordedLevel = balletRecords.reduce((highest, record) => {
    const level = normalizeBalletLevel(record.level);
    return BALLET_LEVEL_ORDER.indexOf(level) > BALLET_LEVEL_ORDER.indexOf(highest)
      ? level
      : highest;
  }, "L1");
  let promotion = getBalletPromotionLevelState(balletRecords, recordedLevel);
  const promotedLevels = [];
  while (!promotion.isFinal && promotion.completed >= promotion.target) {
    promotedLevels.push(promotion.currentLevel);
    promotion = getBalletPromotionLevelState(balletRecords, promotion.nextLevel);
  }
  return {
    ...promotion,
    recordedLevel,
    promotedLevels,
    autoPromoted: promotedLevels.length > 0,
  };
}

function getBalletGrowthLevelState(records) {
  const completed = records.length;
  const current =
    [...BALLET_GROWTH_LEVELS].reverse().find((level) => completed >= level.threshold) ||
    BALLET_GROWTH_LEVELS[0];
  const currentIndex = BALLET_GROWTH_LEVELS.indexOf(current);
  const next = BALLET_GROWTH_LEVELS[currentIndex + 1] || null;
  const levelCompleted = next ? Math.max(0, completed - current.threshold) : 1;
  const levelTarget = next ? Math.max(1, next.threshold - current.threshold) : 1;
  return {
    completed,
    current,
    next,
    levelCompleted,
    levelTarget,
    remaining: next ? Math.max(0, next.threshold - completed) : 0,
  };
}

function renderBalletSwanLevel(level) {
  const stage = qs("#ballet-swan-stage");
  if (!stage) return;
  const safeLevel = Math.max(1, Math.min(10, Math.floor(balletNumber(level, 1))));
  const icon = qs("#ballet-swan-icon");
  stage.dataset.level = String(safeLevel);
  stage.setAttribute("aria-label", `小天鹅成长等级 Lv.${safeLevel}`);
  if (icon) icon.src = `./assets/ballet/swan-lv${safeLevel}.png`;
}

function updateBalletGrowthProgress(selector, fillSelector, value, maximum) {
  const progress = qs(selector);
  const safeMaximum = Math.max(1, Math.floor(balletNumber(maximum, 1)));
  const safeValue = Math.max(0, Math.floor(balletNumber(value)));
  if (progress) {
    progress.setAttribute("aria-valuemax", String(safeMaximum));
    progress.setAttribute("aria-valuenow", String(Math.min(safeValue, safeMaximum)));
  }
  const fill = qs(fillSelector);
  if (fill) fill.style.width = `${Math.min(100, (safeValue / safeMaximum) * 100)}%`;
}

function renderBalletGrowth() {
  const records = getBalletCompletedTrainingRecords();
  const promotion = getBalletPromotionState(records);
  const growth = getBalletGrowthLevelState(records);

  setText(
    "#ballet-promotion-title",
    promotion.isFinal
      ? `${promotion.currentLevel} · 已满级`
      : `${promotion.currentLevel} → ${promotion.nextLevel}`,
  );
  setText(
    "#ballet-promotion-count",
    promotion.isFinal
      ? `本级已上 ${promotion.completed} 节`
      : `已上 ${promotion.completed} / ${promotion.target} 节`,
  );
  setText(
    "#ballet-promotion-rhythm",
    promotion.isFinal
      ? "课程等级已到最高级"
      : `再上 ${promotion.remaining} 节升级到 ${promotion.nextLevel}`,
  );
  setText(
    "#ballet-promotion-note",
    promotion.isFinal
      ? "后续课次继续累计，页面不会回退课程等级。"
      : promotion.autoPromoted
        ? `已自动进入 ${promotion.currentLevel}，本级课次重新累计。`
        : promotion.isRegular
          ? "当前采用规律课次标准。"
          : promotion.sampleSufficient
            ? `当前采用保守课次标准；恢复规律训练后目标可降至 ${promotion.regularTarget} 节。`
            : `当前采用保守课次标准；连续 3 周每周至少 2 节后改用 ${promotion.regularTarget} 节标准。`,
  );
  updateBalletGrowthProgress(
    "#ballet-promotion-progress",
    "#ballet-promotion-progress-fill",
    promotion.isFinal ? Math.max(1, promotion.completed) : promotion.completed,
    promotion.isFinal ? Math.max(1, promotion.completed) : promotion.target,
  );

  renderDanceGrowth(growth);
}

function renderDanceGrowth(growth) {
  setText("#ballet-level-title", `Lv.${growth.current.level}`);
  setText(
    "#ballet-growth-class-count",
    growth.next
      ? `本级 ${growth.levelCompleted} / ${growth.levelTarget} 节`
      : `已累计 ${growth.completed} 节`,
  );
  setText(
    "#ballet-level-next",
    growth.next ? `还差 ${growth.remaining} 节升级到 Lv.${growth.next.level}` : "已满级",
  );
  updateBalletGrowthProgress(
    "#ballet-level-progress",
    "#ballet-level-progress-fill",
    growth.levelCompleted,
    growth.levelTarget,
  );
  renderBalletSwanLevel(growth.current.level);
}

function createBalletManualPlanItem(record) {
  const article = document.createElement("article");
  article.className = "ballet-upcoming-item";
  const main = document.createElement("div");
  main.className = "ballet-upcoming-main";
  const title = document.createElement("strong");
  const meta = document.createElement("small");
  title.textContent = balletCourseName(record);
  const timeRange = [balletStartTime(record), balletEndTime(record)].filter(Boolean).join("–");
  const venue = String(record.venue || "").trim();
  meta.textContent = [
    timeRange,
    balletTeacher(record),
    venue,
  ].filter(Boolean).join(" · ") || "课程详情待补";
  const note = document.createElement("small");
  note.className = "ballet-upcoming-note";
  note.textContent = "仅手动登记，待课后确认；尚未计入训练统计。";
  main.append(title, meta);
  const tags = document.createElement("div");
  tags.className = "ballet-history-meta";
  ["手动待上课", balletTrainingLevelLabel(record)].filter(Boolean).forEach((label) => {
    const span = document.createElement("span");
    span.textContent = label;
    tags.appendChild(span);
  });
  article.append(main, tags, note);
  return article;
}

function createBalletManualPlanDayGroup(dateText, records) {
  const group = document.createElement("article");
  group.className = "ballet-upcoming-day-group";
  const date = document.createElement("time");
  const parsedDate = parseLocalDateTime(dateText);
  date.className = "ballet-upcoming-date";
  if (dateText) date.dateTime = dateText;
  const dateLabel = document.createElement("strong");
  const weekdayLabel = document.createElement("span");
  dateLabel.textContent = dateText
    ? `${Number(dateText.slice(5, 7))}.${Number(dateText.slice(8, 10))}`
    : "--";
  weekdayLabel.textContent = parsedDate
    ? new Intl.DateTimeFormat("zh-CN", { weekday: "long" }).format(parsedDate)
    : "--";
  date.append(dateLabel, weekdayLabel);
  const courses = document.createElement("div");
  courses.className = "ballet-upcoming-day-courses";
  courses.append(...records.map(createBalletManualPlanItem));
  group.append(date, courses);
  return group;
}

function renderBalletManualPlans() {
  const panel = qs("#ballet-manual-plans");
  const list = qs("#ballet-manual-plan-list");
  const records = Array.isArray(balletData.manualPlans) ? balletData.manualPlans : [];
  if (!panel || !list) return;
  panel.hidden = !records.length;
  list.replaceChildren();
  const groups = new Map();
  records.forEach((record) => {
    const date = balletRecordDate(record);
    if (!groups.has(date)) groups.set(date, []);
    groups.get(date).push(record);
  });
  [...groups.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([date, items]) => {
    list.appendChild(createBalletManualPlanDayGroup(date, items));
  });
}

function getBalletTimetableDayState(dateText) {
  const today = localDateKey();
  if (dateText === today) return "today";
  return dateText < today ? "past" : "future";
}

function getBalletTimetableStatus(record = {}) {
  const labels = {
    available: "可约",
    booked: "已预约",
    attended: "已上完",
    transferred: "已转出",
    waitlist: "排队中",
    queue_available: "可排队",
    full: "已满",
    cancelled: "已取消",
    past: "已过",
  };
  const roomKey = balletTimetableCourseAndVenueKey(record);
  const transfers = balletData.transferredRecords;
  const transferred = roomKey && Array.isArray(transfers)
    && transfers.some((item) => balletTimetableCourseAndVenueKey(item) === roomKey);
  if (transferred) return { key: "transferred", label: labels.transferred };
  const key = String(record.availability || "available").toLowerCase();
  if (key !== "cancelled") {
    const attendance = (balletData.records || []).find(item =>
      balletRecordDate(item) === balletRecordDate(record)
      && (!item.venue || !record.venue || item.venue === record.venue)
      && balletTimetableCourseKey(item) === balletTimetableCourseKey(record)
      && hasBalletAttendance(item));
    const phase = attendance && balletAttendancePhase(attendance);
    if (phase) return phase;
  }
  const waitlistPosition = key === "waitlist"
    ? getBalletTimetableWaitlistPosition(record)
    : null;
  return {
    key,
    label: waitlistPosition ? `排队中 ${waitlistPosition}` : labels[key] || "待确认",
  };
}

function getBalletTimetableCounts(record = {}) {
  const bookedCount = Number(record.bookedCount);
  const capacity = Number(record.capacity);
  if (
    record.bookedCount == null || String(record.bookedCount).trim() === ""
    || !Number.isInteger(bookedCount)
    || bookedCount < 0
    || !Number.isInteger(capacity)
    || capacity <= 0
  ) {
    return null;
  }
  const rawWaitlistCount = record.waitlistCount;
  const waitlistCount = Number(rawWaitlistCount);
  const hasWaitlistCount = rawWaitlistCount !== null
    && rawWaitlistCount !== undefined
    && rawWaitlistCount !== ""
    && Number.isInteger(waitlistCount)
    && waitlistCount >= 0;
  return {
    capacity: `${bookedCount}/${capacity} 人`,
    waitlist: hasWaitlistCount ? `排队 ${waitlistCount}` : "",
    accessible: `报名 ${bookedCount}/${capacity} 人${hasWaitlistCount ? `，排队 ${waitlistCount} 人` : ""}`,
  };
}

const balletCourseTooltip = qs("#ballet-course-tooltip");
const balletCourseTooltipAvatars = balletCourseTooltip.querySelector(".ballet-course-tooltip-avatars");
const balletCourseHoverDelay = 500;
const balletAvatarUrl = /^https:\/\/thirdwx\.qlogo\.cn\/mmopen\/vi_32\/[A-Za-z0-9_+=-]{1,192}\/132$/;
const balletInlineAvatar = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
let balletTooltipCard = null;
let balletTooltipShowTimer;
let balletTooltipHideTimer;

function hideBalletCourseTooltip() {
  clearTimeout(balletTooltipShowTimer);
  clearTimeout(balletTooltipHideTimer);
  balletTooltipCard?.removeAttribute("aria-describedby");
  balletTooltipCard = null;
  balletCourseTooltip.hidden = true;
  balletCourseTooltipAvatars.replaceChildren();
}

function renderBalletCourseTooltipAvatars(record) {
  const urls = Array.isArray(record.bookedAvatarUrls) ? record.bookedAvatarUrls.slice(0, 64) : [];
  const capacity = Number(record.capacity);
  // The source roster already lists booked attendees before the waitlist.
  const groups = Number.isInteger(capacity) && capacity > 0
    ? [["已预约", urls.slice(0, capacity)], ["排队中", urls.slice(capacity)]]
    : [["", urls]];
  for (const [label, groupUrls] of groups) {
    const row = document.createElement("div");
    row.className = "ballet-course-tooltip-avatar-row";
    for (const src of groupUrls) {
      const safeUrl = typeof src === "string" && src.length <= 16384
        && (balletAvatarUrl.test(src) || balletInlineAvatar.test(src));
      if (!safeUrl) continue;
      const image = document.createElement("img");
      image.alt = "";
      image.referrerPolicy = "no-referrer";
      image.decoding = "async";
      image.addEventListener("error", () => image.remove(), { once: true });
      image.src = src;
      row.append(image);
    }
    if (!row.childElementCount) continue;
    const group = document.createElement("div");
    group.className = "ballet-course-tooltip-avatar-group";
    if (label) {
      const title = document.createElement("div");
      title.className = "ballet-course-tooltip-avatar-label";
      title.textContent = label;
      group.append(title);
    }
    group.append(row);
    balletCourseTooltipAvatars.append(group);
  }
}

function showBalletCourseTooltip(card, text, record, point) {
  if (balletTooltipCard === card) {
    clearTimeout(balletTooltipHideTimer);
    return;
  }
  hideBalletCourseTooltip();
  balletTooltipCard = card;
  balletTooltipShowTimer = setTimeout(() => {
    if (!card.isConnected || !card.getClientRects().length) {
      hideBalletCourseTooltip();
      return;
    }
    balletCourseTooltip.querySelector("p").textContent = text;
    renderBalletCourseTooltipAvatars(record);
    balletCourseTooltip.hidden = false;
    card.setAttribute("aria-describedby", balletCourseTooltip.id);

    const gap = 8;
    const viewport = document.documentElement;
    const cardRect = card.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = balletCourseTooltip;
    const x = point ? point.x + gap : cardRect.left;
    const below = (point?.y ?? cardRect.bottom) + gap;
    const above = (point?.y ?? cardRect.top) - height - gap;
    const y = below + height + gap <= viewport.clientHeight ? below : above;
    balletCourseTooltip.style.left = Math.max(gap, Math.min(x, viewport.clientWidth - width - gap)) + "px";
    balletCourseTooltip.style.top = Math.max(gap, Math.min(y, viewport.clientHeight - height - gap)) + "px";
  }, balletCourseHoverDelay);
}

balletCourseTooltip.addEventListener("pointerenter", () => clearTimeout(balletTooltipHideTimer));
balletCourseTooltip.addEventListener("pointerleave", (event) => {
  if (!balletTooltipCard?.contains(event.relatedTarget)) hideBalletCourseTooltip();
});
document.addEventListener("scroll", (event) => {
  if (!balletTooltipCard || balletCourseTooltip.contains(event.target)) return;
  // Tabbing to an off-screen card can scroll it into view before the tooltip opens.
  if (balletCourseTooltip.hidden && balletTooltipCard.matches(".is-plan:focus-visible")) return;
  hideBalletCourseTooltip();
}, { capture: true, passive: true });
window.addEventListener("resize", hideBalletCourseTooltip);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && balletTooltipCard) hideBalletCourseTooltip();
});

function createBalletTimetableCourse(record, mobile = false, options = {}) {
  const article = document.createElement("article");
  article.className = mobile ? "ballet-timetable-course is-mobile" : "ballet-timetable-course";
  const teacher = String(balletTeacher(record)).trim();
  if (options.teacherFocus && teacher) {
    article.dataset.teacher = teacher;
    article.setAttribute("role", "button");
    article.tabIndex = 0;
  }
  if (record.school) article.dataset.school = record.school;
  article.dataset.courseType = String(record.courseType || "other").toLowerCase();
  article.dataset.level = String(record.level || "none").toLowerCase();
  article.dataset.compact = Number(record.durationMinutes) <= 60 ? "true" : "false";
  const status = (options.getStatus || getBalletTimetableStatus)(record);
  article.dataset.availability = status.key;

  const title = document.createElement("strong");
  title.textContent = danceCourseTitle(record);
  const meta = document.createElement("small");
  meta.className = "ballet-timetable-meta";
  const detail = document.createElement("small");
  detail.className = "ballet-timetable-meta-detail ballet-timetable-teacher";
  const timeText = [balletStartTime(record), balletEndTime(record)].filter(Boolean).join("–") || "时间待确认";
  const detailText = [balletTeacher(record) || "老师待确认", timeText].join(" · ");
  const creditText = schoolCreditText(record);
  const showCredits = creditText && !record.overview && options.showCountsOnCard !== false
    && (mobile || record.durationMinutes === 90);
  const splitDetails = record.school === "yiruiyun" && (options.showCountsOnCard === false || (showCredits && !mobile));
  detail.textContent = splitDetails ? [teacher || "老师待确认", timeText].join("\n") : detailText;
  if (record.overview) {
    article.dataset.short = String(Number(record.durationMinutes) < 60);
    article.dataset.mine = String(record.mine);
    article.dataset.clash = String(record.clash);
    const location = [balletTeacher(record), record.venue].filter(Boolean).join(" · ");
    detail.textContent = [timeText, location].filter(Boolean).join("\n");
  }
  const counts = getBalletTimetableCounts(record);
  const showCountsOnCard = counts && options.showCountsOnCard !== false;
  if (showCountsOnCard) {
    const capacity = document.createElement("span");
    capacity.className = "ballet-timetable-capacity";
    capacity.textContent = counts.capacity;
    meta.append(capacity);
    if (counts.waitlist && !record.overview) {
      const waitlist = document.createElement("span");
      waitlist.className = "ballet-timetable-waitlist";
      waitlist.textContent = counts.waitlist;
      meta.append(waitlist);
    }
  }
  const foot = document.createElement("div");
  const state = document.createElement("span");
  state.className = "ballet-timetable-state";
  state.textContent = status.label;
  state.dataset.availability = status.key;
  foot.append(state);
  article.append(title);
  const stars = record.difficultyStars;
  let difficulty = "";
  if (record.school === "yiruiyun" && Number.isInteger(stars) && stars > 0 && stars <= 64) {
    difficulty = `难度 ${stars} 星`;
    const rating = document.createElement("span");
    rating.className = "school-difficulty";
    rating.setAttribute("role", "img");
    rating.setAttribute("aria-label", difficulty);
    for (let i = 0; i < stars; i++) rating.append(document.createElement("i"));
    article.append(rating);
  }
  article.append(detail);
  if (showCountsOnCard) {
    if (record.overview) foot.append(meta);
    else article.append(meta);
  }
  if (showCredits) {
    const credits = document.createElement("small");
    credits.className = "ballet-timetable-meta";
    credits.textContent = creditText;
    article.append(credits);
  }
  article.append(foot);
  const tooltipText = [
    record.overview && DANCE_STUDIOS[record.school],
    record.overview && record.date,
    title.textContent,
    difficulty,
    timeText,
    balletTeacher(record),
    record.venue,
    counts?.accessible,
    creditText,
    status.label,
  ].filter(Boolean).join(" · ");
  if (record.overview) article.setAttribute("aria-label", tooltipText);
  article.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") {
      showBalletCourseTooltip(article, tooltipText, record, { x: event.clientX, y: event.clientY });
    }
  });
  article.addEventListener("pointerleave", () => {
    if (article !== balletTooltipCard) return;
    if (balletCourseTooltip.hidden) hideBalletCourseTooltip();
    else balletTooltipHideTimer = setTimeout(hideBalletCourseTooltip, 150);
  });
  article.addEventListener("focus", () => {
    if (article.matches(":focus-visible")) showBalletCourseTooltip(article, tooltipText, record);
  });
  article.addEventListener("blur", () => {
    if (article === balletTooltipCard) hideBalletCourseTooltip();
  });
  return article;
}

const BALLET_TIMETABLE_ROOMS = [
  { key: "large", label: "大教室" },
  { key: "small", label: "小教室" },
];

function balletTimetableRoomKey(record = {}) {
  const venue = String(record.venue || "").replace(/\s+/g, "");
  if (venue.includes("大教室")) return "large";
  if (venue.includes("小教室")) return "small";
  return "unknown";
}

function createBalletTimetableRoomHeader(room, dayState) {
  const header = document.createElement("div");
  header.className = "ballet-timetable-room";
  header.dataset.room = room.key;
  header.dataset.dayState = dayState;
  header.textContent = room.label;
  return header;
}

function createBalletTimetableDayHeader(day, index) {
  const header = document.createElement("div");
  const dateText = String(day.date || "");
  const parsed = parseLocalDateTime(dateText);
  const state = getBalletTimetableDayState(dateText);
  header.className = "ballet-timetable-day";
  header.dataset.dayState = state;
  header.dataset.tone = String(index % 6);
  const weekday = document.createElement("strong");
  weekday.textContent =
    state === "today"
      ? "今天"
      : parsed
        ? new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(parsed)
        : "--";
  const date = document.createElement("span");
  date.textContent = dateText
    ? `${Number(dateText.slice(5, 7))}/${Number(dateText.slice(8, 10))}`
    : "--";
  header.append(weekday, date);
  return header;
}

function balletTimetableStartHour(record = {}) {
  const minutes = balletTimetableMinutesFromTime(balletStartTime(record));
  return minutes === null ? null : Math.floor(minutes / 60);
}

function balletTimetableMinutesFromTime(value) {
  const match = String(value || "").match(/^(\d{2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (
    !Number.isInteger(hour) ||
    !Number.isInteger(minute) ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }
  return hour * 60 + minute;
}

function balletTimetableInterval(record = {}) {
  const start = balletTimetableMinutesFromTime(balletStartTime(record));
  if (start === null) return null;

  const parsedEnd = balletTimetableMinutesFromTime(balletEndTime(record));
  const fallbackDuration = balletMinutes(record) || 60;
  const end = parsedEnd !== null && parsedEnd > start ? parsedEnd : start + fallbackDuration;
  return {
    start,
    end: Math.min(end, 24 * 60),
  };
}

function layoutBalletTimetableRecords(records = []) {
  const items = records
    .map((record) => ({ record, interval: balletTimetableInterval(record) }))
    .filter((item) => item.interval)
    .sort(
      (left, right) =>
        left.interval.start - right.interval.start ||
        left.interval.end - right.interval.end,
    );

  const groups = [];
  let group = [];
  let groupEnd = -1;
  items.forEach((item) => {
    if (group.length && item.interval.start >= groupEnd) {
      groups.push(group);
      group = [];
      groupEnd = -1;
    }
    group.push(item);
    groupEnd = Math.max(groupEnd, item.interval.end);
  });
  if (group.length) groups.push(group);

  groups.forEach((overlapGroup) => {
    const laneEnds = [];
    overlapGroup.forEach((item) => {
      let lane = laneEnds.findIndex((end) => end <= item.interval.start);
      if (lane === -1) {
        lane = laneEnds.length;
        laneEnds.push(item.interval.end);
      } else {
        laneEnds[lane] = item.interval.end;
      }
      item.lane = lane;
    });
    overlapGroup.forEach((item) => {
      item.laneCount = Math.max(1, laneEnds.length);
    });
  });

  return {
    items,
    laneCount: Math.max(1, ...items.map((item) => item.laneCount || 1)),
  };
}

function formatBalletTimetableHour(hour) {
  return `${String(hour).padStart(2, "0")}:00`;
}

function buildBalletTimetableRows(days = []) {
  const intervals = days.flatMap((day) =>
    (Array.isArray(day.records) ? day.records : [])
      .map(balletTimetableInterval)
      .filter(Boolean),
  );
  if (!intervals.length) return [];

  const firstHour = Math.floor(Math.min(...intervals.map((interval) => interval.start)) / 60);
  const lastHour = Math.ceil(Math.max(...intervals.map((interval) => interval.end)) / 60);
  const occupiedHours = new Set();
  for (let hour = firstHour; hour < lastHour; hour += 1) {
    const hourStart = hour * 60;
    const hourEnd = hourStart + 60;
    if (intervals.some((interval) => interval.start < hourEnd && interval.end > hourStart)) {
      occupiedHours.add(hour);
    }
  }

  const rows = [];
  for (let hour = firstHour; hour < lastHour;) {
    if (occupiedHours.has(hour)) {
      rows.push({
        type: "hour",
        hour,
        trackCount: 60,
        label: formatBalletTimetableHour(hour),
      });
      hour += 1;
      continue;
    }

    const gapStart = hour;
    while (hour < lastHour && !occupiedHours.has(hour)) hour += 1;
    rows.push({
      type: "gap",
      trackCount: 1,
      startHour: gapStart,
      endHour: hour,
      label: `${formatBalletTimetableHour(gapStart)}–${formatBalletTimetableHour(hour)}`,
    });
  }
  return rows;
}

function getBalletTimetableDays() {
  const days = balletData.timetable?.days;
  return Array.isArray(days)
    ? days.filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(String(day?.date || "")))
    : [];
}

function updateTimetableTeacher(prefix, days = timetableFocus[prefix].days) {
  const focus = timetableFocus[prefix];
  focus.days = days;
  let totalCourses = 0;
  let teacherCourses = 0;
  const teacherDates = new Set();
  for (const day of days) {
    const records = Array.isArray(day.records) ? day.records : [];
    totalCourses += records.length;
    if (!focus.teacher) continue;
    for (const record of records) {
      if (String(balletTeacher(record)).trim() !== focus.teacher) continue;
      teacherCourses += 1;
      teacherDates.add(day.date);
    }
  }
  if (!teacherCourses) focus.teacher = "";

  qsa(`#${prefix}-timetable-grid .ballet-timetable-course, #${prefix}-timetable-mobile .ballet-timetable-course`).forEach((course) => {
    const selected = course.dataset.teacher === focus.teacher;
    course.classList.toggle("is-teacher-muted", Boolean(focus.teacher) && !selected);
    if (course.dataset.teacher) course.setAttribute("aria-pressed", String(selected));
  });
  const count = focus.teacher
    ? `${focus.teacher} · ${teacherDates.size} 天 · ${teacherCourses} 节`
    : days.length ? `${days.length} 天 · ${totalCourses} 节` : "等待同步";
  setText(`#${prefix}-timetable-count`, count);
}

function renderStudioTimetable(days, grid, mobile, {
  rooms = BALLET_TIMETABLE_ROOMS,
  roomKey = balletTimetableRoomKey,
  getStatus = getBalletTimetableStatus,
} = {}) {
  const courseOptions = { teacherFocus: true, getStatus };
  const rows = buildBalletTimetableRows(days);
  grid.style.setProperty("--ballet-day-count", String(days.length));
  const timeRows = rows
    .map((row) =>
      row.type === "gap"
        ? "30px"
        : "repeat(60, var(--ballet-minute-height))",
    )
    .join(" ");
  grid.style.setProperty("--ballet-time-rows", timeRows);
  let nextGridLine = 3;
  const minuteGridLines = new Map();
  const layoutRows = rows.map((row) => {
    const startLine = nextGridLine;
    const endLine = startLine + row.trackCount;
    nextGridLine = endLine;
    if (row.type === "hour") {
      for (let minute = 0; minute <= 60; minute += 1) {
        minuteGridLines.set(row.hour * 60 + minute, startLine + minute);
      }
    } else {
      minuteGridLines.set(row.startHour * 60, startLine);
      minuteGridLines.set(row.endHour * 60, endLine);
    }
    return { ...row, startLine, endLine };
  });

  const corner = document.createElement("div");
  corner.className = "ballet-timetable-corner";
  corner.textContent = "时间";
  corner.style.gridColumn = "1";
  corner.style.gridRow = "1 / 3";
  const dayHeaders = days.map((day, index) => {
    const header = createBalletTimetableDayHeader(day, index);
    header.style.gridColumn = `${index * 2 + 2} / span 2`;
    header.style.gridRow = "1";
    return header;
  });
  const roomHeaders = days.flatMap((day, index) => {
    const dayState = getBalletTimetableDayState(day.date);
    return rooms.map((room, roomIndex) => {
      const header = createBalletTimetableRoomHeader(room, dayState);
      header.style.gridColumn = String(index * 2 + roomIndex + 2);
      header.style.gridRow = "2";
      return header;
    });
  });
  const timeHeaders = layoutRows.map((row, index) => {
    const time = document.createElement("div");
    time.className = "ballet-timetable-time";
    time.dataset.rowType = row.type;
    time.dataset.rowEdge =
      layoutRows.length === 1
        ? "both"
        : index === 0
          ? "start"
          : index === layoutRows.length - 1
            ? "end"
            : "middle";
    const timeLabel = document.createElement("span");
    timeLabel.className = "ballet-timetable-time-label";
    timeLabel.textContent = row.label;
    time.appendChild(timeLabel);
    time.style.gridColumn = "1";
    time.style.gridRow = `${row.startLine} / ${row.endLine}`;
    return time;
  });
  const finalRow = layoutRows[layoutRows.length - 1];
  const terminalItems = [];
  if (finalRow) {
    const finalHour =
      finalRow.type === "gap" ? finalRow.endHour : Number(finalRow.hour) + 1;
    const endTime = document.createElement("div");
    endTime.className = "ballet-timetable-time ballet-timetable-end-time";
    endTime.dataset.rowType = "end";
    endTime.style.gridColumn = "1";
    endTime.style.gridRow = `${nextGridLine} / span 1`;
    const endTimeLabel = document.createElement("span");
    endTimeLabel.className = "ballet-timetable-time-label";
    endTimeLabel.textContent = formatBalletTimetableHour(finalHour);
    endTime.appendChild(endTimeLabel);
    const endSpacer = document.createElement("div");
    endSpacer.className = "ballet-timetable-end-spacer";
    endSpacer.style.gridColumn = "2 / -1";
    endSpacer.style.gridRow = `${nextGridLine} / span 1`;
    terminalItems.push(endTime, endSpacer);
  }
  grid.append(
    corner,
    ...dayHeaders,
    ...roomHeaders,
    ...timeHeaders,
    ...terminalItems,
  );

  days.forEach((day, index) => {
    const records = Array.isArray(day.records) ? day.records : [];
    const dayState = getBalletTimetableDayState(day.date);
    const dayStartColumn = index * 2 + 2;
    rooms.forEach((room, roomIndex) => {
      layoutRows.forEach((row, rowIndex) => {
        const cell = document.createElement("div");
        cell.className = "ballet-timetable-cell";
        cell.dataset.dayState = dayState;
        cell.dataset.room = room.key;
        cell.dataset.rowType = row.type;
        cell.dataset.rowEdge =
          layoutRows.length === 1
            ? "both"
            : rowIndex === 0
              ? "start"
              : rowIndex === layoutRows.length - 1
                ? "end"
                : "middle";
        cell.style.gridColumn = String(dayStartColumn + roomIndex);
        cell.style.gridRow = `${row.startLine} / ${row.endLine}`;
        grid.appendChild(cell);
      });
    });

    [...rooms, { key: "unknown", label: "未标注教室" }].forEach(
      (room, roomIndex) => {
        const roomRecords = records.filter(
          (record) => roomKey(record) === room.key,
        );
        const recordLayout = layoutBalletTimetableRecords(roomRecords);
        recordLayout.items.forEach(({ record, interval, lane, laneCount }) => {
          const startLine = minuteGridLines.get(interval.start);
          const endLine = minuteGridLines.get(interval.end);
          if (!startLine || !endLine || endLine <= startLine) return;
          const course = createBalletTimetableCourse(record, false, courseOptions);
          course.dataset.dayState = dayState;
          course.dataset.room = room.key;
          course.dataset.overlap = laneCount > 1 ? "true" : "false";
          course.style.gridColumn =
            room.key === "unknown"
              ? `${dayStartColumn} / span 2`
              : String(dayStartColumn + roomIndex);
          course.style.gridRow = `${startLine} / ${endLine}`;
          course.style.setProperty("--ballet-lane-left", `${(lane * 100) / laneCount}%`);
          course.style.setProperty("--ballet-lane-width", `${100 / laneCount}%`);
          grid.appendChild(course);
        });
      },
    );
  });

  const todayIndex = days.findIndex((day) => String(day.date) === localDateKey());
  const now = new Date();
  const nowLine = minuteGridLines.get(now.getHours() * 60 + now.getMinutes());
  if (todayIndex >= 0 && nowLine) {
    const marker = document.createElement("div");
    marker.className = "ballet-timetable-now-line";
    marker.style.gridColumn = "2 / -1";
    marker.style.gridRow = `${nowLine} / span 1`;
    marker.setAttribute("aria-hidden", "true");
    const label = document.createElement("time");
    label.className = "ballet-timetable-now-label";
    label.dateTime = now.toISOString();
    label.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    label.style.gridColumn = "1";
    label.style.gridRow = `${nowLine} / span 1`;
    label.setAttribute("aria-hidden", "true");
    grid.append(marker, label);
  }

  days.forEach((day, index) => {
    const group = document.createElement("section");
    group.className = "ballet-timetable-mobile-day";
    group.dataset.dayState = getBalletTimetableDayState(day.date);
    const header = createBalletTimetableDayHeader(day, index);
    const records = Array.isArray(day.records) ? day.records : [];
    const count = document.createElement("span");
    count.className = "status-pill";
    count.textContent = `${records.length} 节`;
    header.appendChild(count);
    group.appendChild(header);
    if (records.length) {
      [...rooms, { key: "unknown", label: "未标注教室" }].forEach(
        (room) => {
          const roomRecords = records
            .filter((record) => roomKey(record) === room.key)
            .sort(
              (left, right) =>
                String(balletStartTime(left)).localeCompare(String(balletStartTime(right))),
            );
          if (!roomRecords.length) return;
          const roomGroup = document.createElement("div");
          roomGroup.className = "ballet-timetable-mobile-room";
          roomGroup.dataset.room = room.key;
          const roomHeader = document.createElement("div");
          roomHeader.className = "ballet-timetable-mobile-room-head";
          const roomName = document.createElement("strong");
          roomName.textContent = room.label;
          const roomCount = document.createElement("span");
          roomCount.textContent = `${roomRecords.length} 节`;
          roomHeader.append(roomName, roomCount);
          roomGroup.append(
            roomHeader,
            ...roomRecords.map((record) => createBalletTimetableCourse(record, true, courseOptions)),
          );
          group.appendChild(roomGroup);
        },
      );
    } else {
      const empty = document.createElement("p");
      empty.className = "ballet-timetable-empty";
      empty.textContent = "当天暂无课程";
      group.appendChild(empty);
    }
    mobile.appendChild(group);
  });
}

function renderBalletTimetable() {
  hideBalletCourseTooltip();
  const now = Date.now();
  scheduleDanceTimetableUpdate((balletData.records || []).map(row => balletAttendancePhase(row, now)));
  const timetable = balletData.timetable || {};
  const days = getBalletTimetableDays().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const grid = qs("#ballet-timetable-grid");
  const mobile = qs("#ballet-timetable-mobile");
  if (!grid || !mobile) return;

  grid.replaceChildren();
  mobile.replaceChildren();

  if (!days.length) {
    updateTimetableTeacher("ballet", days);
    grid.appendChild(emptyTemplate.content.cloneNode(true));
    mobile.appendChild(emptyTemplate.content.cloneNode(true));
    setText("#ballet-timetable-note", "同步完成后显示本周课程。");
    return;
  }

  renderStudioTimetable(days, grid, mobile);
  updateTimetableTeacher("ballet", days);

  const through = String(timetable.availableThrough || "");
  const throughLabel = through
    ? `${Number(through.slice(5, 7))}月${Number(through.slice(8, 10))}日`
    : "本周";
  setText(
    "#ballet-timetable-note",
    timetable.displayMode === "sunday_plus_next_week"
      ? `已切换为今天（周日）与下周课表 · 课程发布至 ${throughLabel}`
      : `课程发布至 ${throughLabel} · 仅周日 14:30 定时更新，打开页面或手动刷新同步整体数据`,
  );
}

let danceStudio = "all";
let danceWeek = 0;
let danceOverviewFull = false;
let yiruiyunData = null;
let yiruiyunRead = "pending";
let yiruiyunRefresh = "";
let schoolPeriod = "all";
const schoolDistributionSort = { ...balletDistributionSort };
let schoolTeacher = "";
let schoolCourseType = "";
let danceTimetableTimer;
let schoolBackgroundTimer;
let schoolPlanWeek = 0;
let schoolBooking = null;
let schoolRefreshStart = 0;
let schoolRefreshMessage = "";
const DANCE_STUDIOS = { lijun: "李俊芭蕾", yiruiyun: "怡睿韵" };

function validYiruiyun(data) {
  return [1, 2].includes(data?.schemaVersion) && Number.isFinite(Date.parse(data.dataAsOf))
    && (data.schemaVersion === 1 || (Array.isArray(data.packages) && Array.isArray(data.records)
      && Array.isArray(data.timetable) && data.records.every(r => r && typeof r.date === "string")
      && data.packages.every(p => p && typeof p.name === "string" && Number.isFinite(p.remaining) && Number.isFinite(p.total))))
    && Array.isArray(data.schedule) && [...data.schedule, ...(data.timetable || [])].every((row) =>
      row && row.date >= data.from && row.date <= data.through
      && /^\d{2}:\d{2}$/.test(row.startTime) && /^\d{2}:\d{2}$/.test(row.endTime)
      && row.endTime > row.startTime && typeof row.courseName === "string"
      && (row.lessonTopic == null || typeof row.lessonTopic === "string"));
}

function assignYiruiyun(data) {
  const valid = validYiruiyun(data);
  yiruiyunRead = valid ? "success" : "error";
  if (valid) {
    yiruiyunData = data;
    watchSchoolBackground();
  }
}

function schoolAccountTime() {
  if (yiruiyunData?.schemaVersion !== 2) return null;
  return yiruiyunData.accountStatus ? yiruiyunData.accountAsOf : yiruiyunData.dataAsOf;
}

function watchSchoolBackground(deadline = Date.now() + 60000) {
  clearTimeout(schoolBackgroundTimer);
  const snapshot = yiruiyunData;
  const waitingAccount = snapshot?.accountStatus === "pending";
  if ((!waitingAccount && !snapshot?.topicsPending) || getActiveView() !== "ballet") return;
  if (Date.now() >= deadline) {
    if (waitingAccount) {
      yiruiyunData = { ...snapshot, accountStatus: "error" };
      renderDanceSources();
    }
    return;
  }
  schoolBackgroundTimer = setTimeout(async () => {
    if (getActiveView() !== "ballet" || snapshot !== yiruiyunData) return;
    const next = await dataSources.yiruiyun.load({ force: true });
    if (snapshot !== yiruiyunData) return;
    if (!validYiruiyun(next)) return watchSchoolBackground(deadline);
    if (next.dataAsOf !== snapshot.dataAsOf || next.timetableAsOf !== snapshot.timetableAsOf) return;
    const accountReady = waitingAccount && next.accountStatus !== "pending";
    const topicsReady = snapshot.topicsPending && !next.topicsPending;
    if (!accountReady && !topicsReady) return watchSchoolBackground(deadline);
    yiruiyunData = next;
    if (getActiveView() === "ballet" && danceStudio !== "lijun") {
      if (accountReady) renderBallet();
      else renderDanceCalendar();
    }
    watchSchoolBackground(deadline);
  }, waitingAccount ? 2000 : 5000);
}

function danceDates(offset = 0) {
  const monday = utcDayFromDateKey(getBalletWeekInfo().monday);
  return BALLET_PLAN_WEEKDAYS.map((_, i) => dateKeyFromUtcDay(monday + (offset * 7 + i) * 86400000));
}

function schoolWeekAvailable(dates) {
  return dates[0] >= yiruiyunData?.from && dates[6] <= yiruiyunData?.through;
}

function schoolAttendance() {
  const cutoff = Math.min(Date.now(), Date.parse(schoolAccountTime()));
  return (yiruiyunData?.records || []).filter(row => row.attendanceStatus === "attended"
    && (row.endTime ? balletTrainingCompletedAt(row) <= cutoff : row.date < dateKeyInTimeZone()));
}

function danceCompleted(studio = "all") {
  const lijun = studio === "yiruiyun" ? [] : getBalletCompletedTrainingRecords(Date.now());
  const school = studio === "lijun" ? [] : schoolAttendance();
  return [...lijun.map(row => ({ ...row, school: "lijun" })), ...school.map(row => ({ ...row, school: "yiruiyun" }))]
    .sort((a, b) => a.date.localeCompare(b.date));
}

function danceRows(studio, full = false) {
  const rows = [];
  if (studio !== "yiruiyun") {
    const personal = new Map();
    const add = (row, label) => {
      if (row.date && row.startTime && row.endTime) {
        personal.set(balletPlanCourseKey(row), { ...row, school: "lijun", label, mine: true });
      }
    };
    const index = balletTimetableIndex();
    for (const row of balletData.manualPlans || []) add(withBalletSlotCounts(row, index.byVenue), "待上课");
    for (const row of getBalletPlanActualRecords(index)) {
      const state = getBalletPlanRecordStatus(row);
      if (["booked", "already_booked", "waitlist", "waitlisted", "already_waitlisted"].includes(state.key)) {
        add(row, state.label);
      }
    }
    const now = Date.now();
    for (const row of balletData.records || []) {
      const phase = balletAttendancePhase(row, now);
      if (!phase) continue;
      add({ ...withBalletSlotCounts(row, index.byVenue), phase },
        phase.key === "attended" ? "已上课" : phase.label);
    }
    if (full) {
      for (const row of index.slots) {
        const other = personal.get(balletPlanCourseKey(row));
        if (other && (!row.venue || !other.venue || row.venue === other.venue)) continue;
        rows.push({ ...row, school: "lijun", label: getBalletTimetableStatus(row).label, mine: false });
      }
    }
    rows.push(...personal.values());
  }
  if (studio !== "lijun") {
    const add = (row, state) => {
      const course = {
        ...row, ...state, school: "yiruiyun",
        courseType: schoolTimetableCourseType(balletCourseName(row)),
        bookedCount: row.bookedCount ?? row.booked,
      };
      if (!course.mine) course.label = schoolTimetableStatus(course).label;
      rows.push(course);
    };
    const key = row => JSON.stringify([row.date, row.startTime, row.endTime, row.courseName, row.teacher, row.venue]);
    const attended = schoolAttendance().filter(r => r.startTime && r.endTime);
    const done = new Set(attended.map(key));
    const scheduled = uniqueDanceSlots(yiruiyunData?.schedule || [], key);
    for (const row of attended) {
      const slot = scheduled.get(key(row));
      add({ ...slot, ...row }, { label: "已上课", mine: true });
    }
    for (const row of yiruiyunData?.schedule || []) {
      if (!done.has(key(row))) add(row, { label: "已排课", mine: true });
    }
    if (full) {
      for (const row of yiruiyunData?.timetable || []) {
        add(row, { phase: schoolTimetablePhase(row), mine: false });
      }
    }
  }
  return rows.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

function danceNext(rows) {
  return rows.find(row => row.mine && row.label !== "已上课"
    && Date.parse(`${row.date}T${row.startTime}:00+08:00`) >= Date.now());
}

function danceDuration(rows) {
  const minutes = rows.reduce((sum, row) => sum + (balletMinutes(row) || 0), 0);
  if (rows.some(row => balletMinutes(row) == null)) return minutes ? `已知 ${formatBalletHours(minutes)} 小时` : "时长待确认";
  return `${formatBalletHours(minutes)} 小时`;
}

function danceSourceState() {
  if (yiruiyunRefresh === "loading") {
    const seconds = Math.max(0, Math.floor((Date.now() - schoolRefreshStart) / 1000));
    return `刷新中 ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  }
  if (cloudSnapshot?.schoolpal?.courseSync === "auth" && yiruiyunRefresh !== "success") return "登录待更新";
  if (yiruiyunRefresh === "error") return yiruiyunData ? "刷新失败 · 上次数据" : "刷新失败";
  if (yiruiyunRead === "error") return yiruiyunData ? "读取失败 · 上次课表" : "课表暂不可用";
  if (!yiruiyunData) return "等待同步";
  if (Date.now() - Date.parse(yiruiyunData.dataAsOf) > 7 * 3600000) return "课表待更新";
  return "";
}

const SCHOOL_TIMETABLE_ROOMS = [
  { key: "one", label: "教室1" },
  { key: "two", label: "教室2" },
];

function schoolTimetableRoomKey(record) {
  const venue = String(record.venue || "").replace(/\s+/g, "");
  return SCHOOL_TIMETABLE_ROOMS.find(room => venue === room.label)?.key || "unknown";
}

// Match named levels before the general 软开 group, and 芭蕾 before 基训.
const SCHOOL_COURSE_TYPES = [
  ["advanced_soft", "高级软开", /高级软开|软开高级/],
  ["basic_soft", "基础软开", /基础软开|软开基础/],
  ["soft_open", "软开", /软开|^体验课$/],
  ["rhythm", "身韵", /身韵/],
  ["phrase", "小舞段", /小舞段/],
  ["technique", "技巧", /技巧|跳转翻/],
  ["ballet", "芭蕾", /芭蕾/],
  ["sword", "剑舞", /剑舞/],
  ["sleeve", "袖舞", /袖舞|水袖/],
  ["folk", "民族舞", /民族舞|民间舞/],
  ["modern", "现代舞", /现代舞/],
  ["dunhuang", "敦煌舞", /敦煌/],
  ["foundation", "基训", /基训|把杆|基本功/],
  ["repertoire", "剧目表演", /剧目|角色塑造/],
  ["conditioning", "体能", /体能|素质/],
  ["trial", "体验课", /体验/],
  ["other", "其他", /.*/],
];

function schoolTimetableCourseType(name) {
  const title = name.replace(/\s+/g, "");
  return SCHOOL_COURSE_TYPES.find(([, , pattern]) => pattern.test(title))[0];
}

function schoolLessonCredits(row) {
  if (Number.isFinite(row.consumed)) return row.consumed;
  const base = balletMinutes(row) === 90 ? 2 : 1;
  const booked = row.bookedCount ?? row.booked;
  if (booked === 2) return base * 1.5;
  // Four students meet the downstairs minimum. Upstairs needs five.
  if (booked === 3 || (booked === 4 && schoolTimetableRoomKey(row) === "two")) return base * 1.2;
  return base;
}

function schoolCreditText(row) {
  if (row.school !== "yiruiyun") return "";
  const credits = schoolLessonCredits(row);
  if (row.durationMinutes !== 90 && credits === 1) return "";
  if (Number.isFinite(row.consumed)) return `实扣 ${row.consumed} 课时`;
  return row.mine || credits !== 2 ? `预计扣 ${credits} 课时` : "每节 2 课时";
}

function filterSchoolTimetable(rows) {
  const group = qs("#school-course-types");
  const present = new Set(rows.map(row => row.courseType));
  if (!present.has(schoolCourseType)) schoolCourseType = "";
  if (!group.childElementCount) {
    for (const [key, label] of [["", "全部课型"], ...SCHOOL_COURSE_TYPES]) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.school = "yiruiyun";
      button.dataset.courseType = key;
      button.textContent = label;
      group.append(button);
    }
  }
  for (const button of group.children) {
    const key = button.dataset.courseType;
    button.hidden = key !== "" && !present.has(key);
    button.setAttribute("aria-pressed", String(key === schoolCourseType));
  }
  return schoolCourseType ? rows.filter(row => row.courseType === schoolCourseType) : rows;
}

function schoolTimetablePhase(row) {
  const now = Date.now();
  const end = balletTrainingCompletedAt(row);
  if (end <= now) return { key: "past", label: "已结束" };
  const start = Date.parse(`${row.date}T${row.startTime}:00+08:00`);
  return start <= now ? { key: "ongoing", label: "上课中", next: end } : { next: start };
}

function schoolTimetableStatus(row) {
  if (row.mine) return { key: row.label === "已上课" ? "attended" : "booked", label: row.label };
  const phase = row.phase ?? schoolTimetablePhase(row);
  if (phase.key) return phase;
  if (!getBalletTimetableCounts(row)) return { key: "unknown", label: "场馆排课" };
  return row.bookedCount >= row.capacity
    ? { key: "full", label: "已满" } : { key: "available", label: "有余位" };
}

function renderSchoolTimetable(dates, week) {
  hideBalletCourseTooltip();
  const grid = qs("#school-timetable-grid");
  const mobile = qs("#school-timetable-mobile");
  grid.replaceChildren();
  mobile.replaceChildren();
  qs("#school-timetable").hidden = !week.length;
  const empty = qs("#school-timetable-empty");
  empty.hidden = Boolean(week.length);
  if (!week.length) {
    empty.textContent = yiruiyunData ? "这周暂无已同步的课程" : danceSourceState();
    updateTimetableTeacher("school", []);
    setText("#school-timetable-count", yiruiyunData ? "0 节" : "等待同步");
    return;
  }
  const days = dates.map(date => ({
    date,
    records: week.filter(row => row.date === date),
  }));
  renderStudioTimetable(days, grid, mobile, {
    rooms: SCHOOL_TIMETABLE_ROOMS,
    roomKey: schoolTimetableRoomKey,
    getStatus: schoolTimetableStatus,
  });
  updateTimetableTeacher("school", days);
}

function positionDanceWeek(container, viewKey) {
  const changed = container.dataset.view !== viewKey;
  container.dataset.view = viewKey;
  if (container.clientWidth === 0 || container.scrollWidth <= container.clientWidth) return;
  const courses = [...container.querySelectorAll(".is-plan")];
  const bounds = container.getBoundingClientRect();
  const gutter = container.querySelector(".ballet-plan-week-time-corner")?.offsetWidth || 0;
  if (!changed && courses.some(course => {
    const rect = course.getBoundingClientRect();
    return rect.left >= bounds.left + gutter && rect.right <= bounds.right;
  })) return;
  const first = courses.find(course => course.dataset.dayState !== "past") || courses[0];
  const day = first && [...container.querySelectorAll(".ballet-plan-week-day-header")].find(header =>
    Number(header.style.gridColumnStart) === Number(first.style.gridColumnStart)
    || Number(header.style.gridColumnStart) + 1 === Number(first.style.gridColumnStart));
  const target = day && day.offsetWidth <= container.clientWidth - gutter ? day : first;
  const left = target ? target.getBoundingClientRect().left - bounds.left + container.scrollLeft - gutter - 1 : 0;
  container.scrollLeft = container.scrollWidth - container.clientWidth < gutter ? 0 : left;
}

function scheduleDanceTimetableUpdate(phases) {
  clearTimeout(danceTimetableTimer);
  const next = Math.min(...phases.map(phase => phase?.next ?? Infinity));
  if (!Number.isFinite(next) || next - Date.now() > 2147483647) return;
  danceTimetableTimer = setTimeout(() => {
    if (getActiveView() !== "ballet") return;
    if (danceStudio === "lijun") {
      renderBalletPlanWeek();
      renderBalletTimetable();
    } else {
      renderDanceCalendar();
    }
  }, Math.max(0, next - Date.now()));
}

function renderDanceCalendar() {
  const dates = danceDates(danceWeek);
  const isSchool = danceStudio === "yiruiyun";
  const full = isSchool || danceOverviewFull;
  const allRows = danceRows(danceStudio, full).filter(row => dates.includes(row.date));
  // Repaint at the next start/end even if the page stays open. No source refresh.
  scheduleDanceTimetableUpdate(allRows.map(row => row.phase));
  const teacher = qs("#dance-teacher");
  teacher.hidden = !isSchool;
  if (isSchool) {
    const names = [...new Set(allRows.map(balletTeacher).filter(Boolean))].sort((a, b) => a.localeCompare(b, "zh-CN"));
    if (!names.includes(schoolTeacher)) schoolTeacher = "";
    teacher.replaceChildren(new Option("全部老师", ""), ...names.map(name => new Option(name, name)));
    teacher.value = schoolTeacher;
  }
  const week = teacher.hidden || !schoolTeacher ? allRows : allRows.filter(r => balletTeacher(r) === schoolTeacher);
  const today = dateKeyInTimeZone();
  const overlaps = new Set();
  for (const row of week.filter(item => item.mine && item.date >= today)) {
    for (const other of week) {
      if (other.mine && row.school !== other.school && row.date === other.date
          && row.startTime < other.endTime && other.startTime < row.endTime) {
        overlaps.add(row);
        overlaps.add(other);
      }
    }
  }
  const warning = qs("#dance-conflicts");
  warning.hidden = !overlaps.size;
  warning.textContent = [...new Set([...overlaps].map(row => formatBalletWeekDate(row.date)))].join("、")
    + " 有课程时间重叠，请核对两家机构的安排。";
  setText("#dance-week-heading", isSchool
    ? (danceWeek ? "下周课程表" : "本周课程表")
    : (full ? "全部课程" : "周安排"));
  qs("#dance-mode").hidden = danceStudio !== "all";
  qsa("[data-schedule]").forEach(button => button.setAttribute("aria-pressed", String((button.dataset.schedule === "full") === danceOverviewFull)));
  qs("#dance-prev").disabled = danceWeek <= (danceStudio === "all" ? -2 : 0);
  qs("#dance-next").disabled = danceWeek >= (danceStudio === "all" ? 2 : 1);
  setText("#dance-week-label", getBalletPlanWeekLabel(danceWeek));
  setText("#dance-range", dates[0].slice(5).replace("-", "/") + "–" + dates[6].slice(5).replace("-", "/"));
  const hasSchoolpal = schoolWeekAvailable(dates);
  const hasTimetable = getBalletTimetableDays().some(day => dates.includes(day.date));
  const notes = [];
  if (full && danceStudio === "all") notes.push(hasTimetable ? "李俊芭蕾展示场馆课表" : "该周暂无李俊场馆课表，仅展示已知安排");
  if (!isSchool || yiruiyunData?.timetable) notes.push("人数为已约 / 总名额");
  notes.push(!hasSchoolpal ? "怡睿韵暂无该周数据" : !yiruiyunData.timetable ? "怡睿韵仅有个人排课"
    : full ? "怡睿韵含校宝开放的场馆课表" : "仅展示个人安排，切换到「全部课程」查看场馆课表");
  if (isSchool && yiruiyunData?.timetableAsOf) notes.push(`场馆课表更新 ${formatBalletSessionTimestamp(yiruiyunData.timetableAsOf).slice(5)}`);
  setText("#dance-caption", notes.join(" · "));
  const calendar = qs("#dance-calendar");
  calendar.hidden = isSchool;
  if (isSchool) {
    calendar.replaceChildren();
    renderSchoolTimetable(dates, filterSchoolTimetable(week));
    return;
  }
  const viewKey = dates[0] + (full ? "-full" : "-mine");
  if (calendar.contains(balletTooltipCard)) hideBalletCourseTooltip();
  calendar.replaceChildren();
  const days = dates.map((date, index) => ({ date, weekday: BALLET_PLAN_WEEKDAYS[index] }));
  const records = week.map(row => ({
    ...row, overview: true, clash: overlaps.has(row),
  }));
  renderBalletPlanWeekTimeline(calendar, days, records, {
    rooms: ["lijun", "yiruiyun"].map(key => ({ key, label: DANCE_STUDIOS[key] })),
    roomKey: row => row.school,
    minLaneWidth: 116,
    getStatus: row => {
      const key = row.school === "yiruiyun" ? schoolTimetableStatus(row).key
        : row.phase ? row.phase.key
        : row.mine ? getBalletPlanAvailability(row) : getBalletTimetableStatus(row).key;
      return { key, label: row.label };
    },
  });
  positionDanceWeek(calendar, viewKey);
}

function danceMetric(label, value, detail, tone, { hint = "", split, extra = "" } = {}) {
  const title = hint ? ` title="${escapeHtml(hint)}"` : "";
  const studios = split ? Object.keys(DANCE_STUDIOS).map(key =>
    `<small class="dance-split" data-school="${key}">${DANCE_STUDIOS[key]}<b>${escapeHtml(split[key])}</b></small>`
  ).join("") : "";
  return `<article class="panel dance-metric" data-tone="${tone}"${title}><span>${label}</span>
    <strong>${escapeHtml(value)}</strong><small>${escapeHtml(detail)}</small>${studios}${extra}</article>`;
}

// Transfers affect spending, never attendance or achievements.
function danceExpenses(completed) {
  const transfers = (balletData.transferredRecords || []).map(row => ({ ...row, school: "lijun" }));
  return completed.concat(transfers).sort((a, b) => a.date.localeCompare(b.date));
}

// Keep prices and differences in fen. The first trial is also a manual entry.
const LIJUN_STANDARD_FEN = 12000;
const LIJUN_TRANSFER_FEN = 8000;

function isLijunTrial(row) {
  return row.date === "2026-07-25" && row.startTime === "11:30";
}

function danceLessonCostFen(row) {
  if (row.school === "lijun") {
    const price = row.specialAnnualCard === true ? 11100 : LIJUN_STANDARD_FEN;
    if (row.attendanceStatus === "transferred") return price - LIJUN_TRANSFER_FEN;
    if (isLijunTrial(row)) return 6000;
    return row.recordOrigin === "manual" ? LIJUN_TRANSFER_FEN : price;
  }
  if (row.date === "2026-12-19" && (row.packageName || balletCourseName(row)) === "体验课") return 1;
  return Math.round(schoolLessonCredits(row) * (540000 / 96));
}

function danceAmount(fen) {
  return (fen / 100).toLocaleString("zh-CN", { maximumFractionDigits: 2 });
}

function danceYuan(fen) {
  return `${danceAmount(fen)} 元`;
}

function danceCost(rows) {
  const cost = { lijun: 0, yiruiyun: 0, bargains: 0, transfers: 0, loss: 0 };
  for (const row of rows) {
    const fee = danceLessonCostFen(row);
    cost[row.school] += fee;
    if (row.school !== "lijun") continue;
    if (row.attendanceStatus === "transferred") {
      cost.transfers++;
      cost.loss += fee;
    } else if (row.recordOrigin === "manual" && row.attendanceStatus === "attended" && !isLijunTrial(row)) {
      cost.bargains++;
    }
  }
  const saved = cost.bargains * (LIJUN_STANDARD_FEN - LIJUN_TRANSFER_FEN);
  return { ...cost, total: cost.lijun + cost.yiruiyun, saved, net: saved - cost.loss };
}

function danceWeeklyMetric(expenses, dates, ready) {
  if (!ready || !schoolWeekAvailable(dates)) {
    return danceMetric("本周预计消费", "—", "等待两家课程数据", "purple");
  }
  // An untimed deduction can overlap an existing slot. Count the confirmed fee once.
  const untimed = expenses.filter(row => row.school === "yiruiyun" && (!row.startTime || !row.endTime));
  const pending = danceRows("all").filter(row => {
    if (!row.mine || row.label === "已上课") return false;
    if (row.school !== "yiruiyun") return true;
    const match = untimed.findIndex(item => item.date === row.date && item.teacher === row.teacher);
    if (match < 0) return true;
    untimed.splice(match, 1);
    return false;
  });
  const personal = expenses.concat(pending);
  const weekCost = days => danceCost(personal.filter(row => days.includes(row.date)));
  const current = weekCost(dates);
  const settled = danceCost(expenses.filter(row => dates.includes(row.date)));
  const previous = weekCost(danceDates(-1));
  const nextDates = danceDates(1);
  const next = schoolWeekAvailable(nextDates) ? weekCost(nextDates) : null;
  const change = current.total - previous.total;
  const direction = change > 0 ? "up" : change < 0 ? "down" : "";
  const amount = Math.abs(change);
  const comparison = !change ? "持平" : previous.total
    ? `${(amount * 100 / previous.total).toFixed(1)}%` : danceYuan(amount);
  const difference = change ? `比上周${change > 0 ? "多" : "少"} ${danceYuan(amount)}` : "与上周持平";
  const breakdown = cost => `李俊芭蕾 ${danceYuan(cost.lijun)} · 怡睿韵 ${danceYuan(cost.yiruiyun)}`;
  const hint = [`${difference}，上周合计 ${danceYuan(previous.total)}`, `本周 ${breakdown(current)}（待上含候补）`,
    next ? `下周 ${breakdown(next)}` : "下周课表待同步"].join("\n");
  const extra = `<footer class="dance-cost-footer">
    <small>较上周 <b data-direction="${direction}">${comparison}</b></small>
    <small class="dance-cost-forecast">下周预计消费 <b>${next ? danceYuan(next.total) : "待同步"}</b></small>
  </footer>`;
  const detail = `${settled.loss ? "已消费" : "已上"} ${danceAmount(settled.total)} · 待上 ${danceAmount(current.total - settled.total)}`;
  return danceMetric("本周预计消费", danceYuan(current.total), detail, "purple", {
    split: { lijun: danceYuan(current.lijun), yiruiyun: danceYuan(current.yiruiyun) }, hint, extra,
  });
}

function danceAttendanceMetric(label, records, ready, tone) {
  if (!ready) return danceMetric(label, "—", "等待出勤记录", tone);
  const count = key => records.filter(row => row.school === key).length + " 节";
  return danceMetric(label, records.length + " 节", danceDuration(records), tone, {
    split: { lijun: count("lijun"), yiruiyun: count("yiruiyun") },
  });
}

function danceTotalMetric(cost, completed, ready) {
  if (!ready) return danceMetric("累计消费", "—", "等待两家出勤数据", "rose");
  const count = completed.length;
  const first = completed[0]?.date;
  const today = dateKeyInTimeZone();
  const months = first ? trainingCalendarSpan(first, today).months : 0;
  const detail = count ? `课均 ${danceYuan((cost.total - cost.loss) / count)}` : "暂无已上课程";
  return danceMetric("累计消费", danceYuan(cost.total), detail, "rose", {
    split: { lijun: danceYuan(cost.lijun), yiruiyun: danceYuan(cost.yiruiyun) },
    hint: months > 0 ? `${first} 至 ${today}，共 ${months} 个自然月，含未上课月份` : "",
    extra: `<footer class="dance-cost-footer">
      <small>${cost.net < 0 ? "净亏损" : "已节省"} <b data-loss="${cost.net < 0}">${danceYuan(Math.abs(cost.net))}</b></small>
      <small class="dance-cost-average">平均月消费 <b>${months > 0 ? danceYuan(cost.total / months) : "—"}</b></small>
    </footer>`,
  });
}

function danceMonthlyCosts(expenses, cumulative) {
  const months = new Map();
  for (const row of expenses) {
    const month = row.date.slice(0, 7);
    if (!months.has(month)) months.set(month, []);
    months.get(month).push(row);
  }
  const cursor = new Date(utcDayFromDateKey(expenses[0].date));
  cursor.setUTCDate(1);
  const through = [balletData.dataAsOf || balletData.sync?.lastSuccessAt, schoolAccountTime(), dateKeyInTimeZone()]
    .map(date => date.slice(0, 7)).sort()[0];
  const last = expenses.at(-1).date.slice(0, 7);
  const end = utcDayFromDateKey((through > last ? through : last) + "-01");
  const entries = [];
  let lijun = 0, yiruiyun = 0;
  while (cursor.getTime() <= end) {
    const month = dateKeyFromUtcDay(cursor).slice(0, 7);
    const cost = danceCost(months.get(month) || []);
    lijun = cumulative ? lijun + cost.lijun : cost.lijun;
    yiruiyun = cumulative ? yiruiyun + cost.yiruiyun : cost.yiruiyun;
    entries.push({ month, lijun, yiruiyun, yuan: (lijun + yiruiyun) / 100 });
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return entries;
}

function renderDanceSpending(expenses = danceExpenses(danceCompleted())) {
  const chart = qs("#dance-spending-chart");
  const detail = qs("#dance-spending-detail");
  const savings = qs("#dance-savings");
  const ready = (balletData.dataAsOf || balletData.sync?.lastSuccessAt) && schoolAccountTime();
  if (!ready || !expenses.length) {
    detail.replaceChildren();
    savings.replaceChildren();
    chart.innerHTML = `<p class="empty-state">${ready ? "暂无消费记录" : "等待两家出勤数据"}</p>`;
    return;
  }
  const cost = danceCost(expenses);
  const { saved, net } = cost;
  savings.innerHTML = `<strong data-loss="${net < 0}">${net < 0 ? "净亏损" : "已节省"} ${danceYuan(Math.abs(net))}</strong>
    <span>捡漏 ${cost.bargains} 节 · 省 ${danceYuan(saved)}</span>
    <span>转出 ${cost.transfers} 节 · 亏 ${danceYuan(cost.loss)}</span>`;
  const cumulative = qs('[data-spending="cumulative"]').getAttribute("aria-pressed") === "true";
  const entries = danceMonthlyCosts(expenses, cumulative);
  const compact = chart.clientWidth < 560;
  const width = Math.max(chart.clientWidth, 80 + (entries.length - 1) * (compact ? 50 : 64));
  chart.innerHTML = createLineChart(entries, {
    key: "yuan", title: cumulative ? "累计消费（元）" : "每月消费（元）",
    stroke: "var(--card-color)", width, height: compact ? 244 : 314, interactive: true,
    padding: { left: compact ? 48 : 56, right: 32, bottom: 42 }, labelInterval: 1,
    xFormatter: entry => compact ? entry.month.slice(2).replace("-", "/") : entry.month,
    formatter: value => value.toLocaleString("zh-CN", { maximumFractionDigits: 2 }),
    yFormatter: value => Number(value.toFixed(2)),
  });
  const points = chart.querySelectorAll(".chart-point-group");
  const show = index => {
    const entry = entries[index];
    points.forEach((point, i) => point.classList.toggle("is-selected", i === index));
    detail.innerHTML = `<b>${cumulative ? "截至 " : ""}${escapeHtml(entry.month)} · ${danceYuan(entry.lijun + entry.yiruiyun)}</b>
      <span data-school="lijun">李俊芭蕾 ${danceYuan(entry.lijun)}</span>
      <span data-school="yiruiyun">怡睿韵 ${danceYuan(entry.yiruiyun)}</span>`;
  };
  points.forEach((point, index) => {
    point.setAttribute("tabindex", "0");
    point.setAttribute("aria-label", `${entries[index].month}，${danceYuan(entries[index].lijun + entries[index].yiruiyun)}`);
    point.addEventListener("focus", () => show(index));
    point.addEventListener("pointerenter", () => show(index));
  });
  show(entries.length - 1);
  chart.scrollLeft = chart.scrollWidth;
}

function dancePanel(title, eyebrow, body) {
  return `<article class="panel"><header class="panel-head"><div><p class="eyebrow">${eyebrow}</p>
    <h2>${title}</h2></div></header>${body}</article>`;
}

function danceDetail(label, value) {
  return `<div class="dance-detail"><span>${escapeHtml(label)}</span><b>${escapeHtml(value)}</b></div>`;
}

function danceTeacherPanel(rows, planned) {
  const counts = new Map();
  for (const item of rows) {
    const name = balletTeacher(item) || "未标注";
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  const max = Math.max(1, ...counts.values());
  const content = [...counts].sort((a, b) => b[1] - a[1]).map(([name, count]) =>
    `<div class="dance-teacher"><span>${escapeHtml(name)}</span><progress max="${max}" value="${count}" aria-label="${escapeHtml(name)}"></progress><b>${count} 节</b></div>`).join("");
  return dancePanel(planned ? "排课老师" : "授课老师", planned ? "Two Weeks" : "Attendance", content || "暂无记录");
}

function danceTrendPanel(records) {
  const anchor = new Date(utcDayFromDateKey(dateKeyInTimeZone()));
  anchor.setUTCDate(1);
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(anchor);
    date.setUTCMonth(date.getUTCMonth() - 5 + index);
    const period = dateKeyFromUtcDay(date).slice(0, 7);
    const rows = records.filter(row => row.date.startsWith(period));
    return { period, count: rows.length, duration: danceDuration(rows) };
  });
  const max = Math.max(1, ...months.map(row => row.count));
  return dancePanel("训练趋势", "Last 6 Months", '<div class="dance-trend">' + months.map(({ period, count, duration }) =>
    `<div title="${period} · ${count} 节 · ${duration}"><b>${count}</b><i style="height:${count / max * 94}px"></i><small>${Number(period.slice(5))}月</small></div>`
  ).join("") + "</div>");
}

function schoolAchievements(records) {
  const groups = [{ key: "all", title: "总", emblem: "swan", records }];
  for (const name of new Set(records.map(balletCourseName))) {
    groups.push({ key: name, title: name, emblem: "studio", records: records.filter(r => balletCourseName(r) === name) });
  }
  return groups.flatMap(group => ["classes", "hours"].map(metric => ({
    key: "school-" + group.key, title: group.title + (metric === "classes" ? "课次" : "时长"),
    metric, emblem: group.emblem,
    ...getBalletAchievementProgress(group.records, metric, !!schoolAccountTime()),
  })));
}

function trainingGroups(records, labelFor) {
  const groups = new Map();
  for (const row of records) {
    const label = labelFor(row);
    const total = groups.get(label) || { label, classes: 0, minutes: 0 };
    total.classes += 1;
    const minutes = balletMinutes(row);
    total.minutes = minutes == null || total.minutes == null ? null : total.minutes + minutes;
    groups.set(label, total);
  }
  return [...groups.values()];
}

function renderSchoolRecords(completed) {
  const until = dateKeyInTimeZone();
  const monthly = schoolPeriod === "month";
  const prefix = schoolPeriod === "all" ? "" : until.slice(0, monthly ? 7 : 4);
  const selected = completed.filter(row => row.date.startsWith(prefix));
  const aggregate = {
    classes: selected.length,
    minutes: !schoolAccountTime() || selected.some(row => balletMinutes(row) == null) ? null
      : selected.reduce((sum, row) => sum + balletMinutes(row), 0),
  };
  const labels = new Map(SCHOOL_COURSE_TYPES);
  aggregate.byCourseType = trainingGroups(selected, row => labels.get(schoolTimetableCourseType(balletCourseName(row))));
  const breakdowns = {
    levels: trainingGroups(selected, danceCourseTitle),
    teachers: trainingGroups(selected, row => balletTeacher(row) || "老师待确认"),
  };
  let trend = null;
  if (prefix) {
    const entries = aggregateBalletRecords(monthly ? "day" : "month", selected);
    trend = {
      entries: monthly ? fillBalletDays(entries, prefix) : fillBalletMonths(entries, prefix, Number(until.slice(5, 7))),
      title: monthly ? `${Number(prefix.slice(5))} 月` : `${prefix} 年`,
      chartType: monthly ? "heatmap" : "line", month: until.slice(0, 7),
      missingDuration: aggregate.minutes == null,
      coverageDate: schoolAccountTime()?.slice(0, 10), xFormatter: r => `${Number(r.date.slice(5, 7))}月`,
    };
  }
  renderTrainingPanel(aggregate, breakdowns, { records: selected, trend });
  const records = (yiruiyunData?.records || []).filter(row => row.date.startsWith(prefix))
    .sort((a, b) => b.date.localeCompare(a.date));
  const attended = new Set(selected);
  const history = records.map(row => danceDetail(`${row.date} · ${danceCourseTitle(row)}`,
    [attended.has(row) ? "已上课" : "出勤待确认", row.teacher, row.durationMinutes && `${row.durationMinutes} 分钟`,
      `消耗 ${row.consumed} 课时`].filter(Boolean).join(" · "))).join("");
  qs("#school-history .school-records").innerHTML = history || (schoolAccountTime() ? "暂无上课记录" : "等待同步");
}

function renderSchoolBooking() {
  const data = schoolBooking;
  const last = data?.last;
  const states = {
    booked: "预约成功", existing: "已排课", ready: "有余位", missing: "未查到", full: "已满",
    ambiguous: "匹配不唯一", conflict: "排课冲突", rejected: "预约受限", auth: "登录失效",
    error: "查询失败", late: "采样超时", unknown: "待核实",
  };
  const health = { pending: "待运行", ok: "计划中", auth: "登录待更新", error: "检查异常" }[data?.health] || "暂无数据";
  const stamp = last ? formatBalletSessionTimestamp(last.at).slice(5) : "暂无执行";
  const confirmed = ["booked", "existing"].includes(last?.status);
  const missed = ["full", "missing", "conflict", "rejected"].includes(last?.status);
  const status = states[last?.status] || health;
  const state = data?.health === "ok" && last ? status : health;
  setText("#school-run-health", state);
  qs("#school-run-health").dataset.state = ["auth", "error"].includes(data?.health) ? "error" : confirmed ? "success" : "stale";
  setText("#school-run-total", data ? data.booked + " 节" : "--");
  setText("#school-run-average", formatBalletBookingDuration(data?.averageMs));
  setText("#school-run-samples", data?.runs ? "累计 " + data.runs + " 次检查" : "暂无执行记录");
  setText("#school-run-state", state);
  setText("#school-run-when", last ? "最近执行 " + stamp : "暂无执行记录");
  setText("#school-run-at", last ? "1 节课程 · " + stamp : stamp);
  setText("#school-run-success", confirmed || missed ? (last.status === "booked" ? "1 节" : "0 节") : "—");
  setText("#school-run-note", last ? last.date.slice(5).replace("-", "/") + " " + last.courseName : "等待首次执行");
  setText("#school-run-missed", confirmed ? "0 节" : missed ? "1 节" : "—");
  setText("#school-run-detail", confirmed ? "无需处理" : last?.status === "unknown" ? "请核对个人安排" : last ? status : "暂无执行记录");
  setText("#school-run-target", last ? [last.date, last.startTime + "–" + last.endTime, last.courseName, last.teacher, last.venue, status].join(" · ") : "等待首次执行");
  setText("#school-run-cost", formatBalletBookingDuration(last?.elapsedMs));
  setText("#school-cloud-booking", health + (last ? " · " + stamp + " " + states[last.status] : ""));
  const samples = ["20:59", "21:01"].map(time => {
    const sample = data?.samples?.[time];
    return time + " " + (Number.isInteger(sample?.visible)
      ? sample.visible + " 节，软开课27 " + states[sample.status] : states[sample?.status] || "暂无记录");
  }).join(" · ");
  const observed = Object.keys(data?.samples || {}).length > 0;
  setText("#school-cloud-release", observed ? samples : "");
  qs("#school-release-check").hidden = !observed;
  setText("#school-release-check", "1 月 2 日课表 · " + samples);
  const rules = qs("#school-booking-rules");
  rules.replaceChildren();
  if (!data) rules.textContent = "暂无自动预约数据";
  for (const rule of data?.rules || []) {
    const card = document.createElement("article");
    card.className = "ballet-booking-summary-card";
    card.dataset.tone = "green";
    const title = document.createElement("span");
    title.textContent = BALLET_PLAN_WEEKDAYS[rule.weekday - 1] + " " + rule.startTime + "–" + rule.endTime;
    const name = document.createElement("strong");
    name.textContent = rule.courseName;
    const detail = document.createElement("small");
    detail.textContent = rule.teacher + " · " + rule.venue;
    card.append(title, name, detail);
    rules.append(card);
  }
}

function renderSchoolPlanWeek() {
  const container = qs("#school-plan-days");
  if (container.contains(balletTooltipCard)) hideBalletCourseTooltip();
  const dates = danceDates(schoolPlanWeek);
  const days = dates.map((date, index) => ({ date, weekday: BALLET_PLAN_WEEKDAYS[index] }));
  const records = danceRows("yiruiyun").filter(row => dates.includes(row.date));
  const available = schoolWeekAvailable(dates);
  setText("#school-plan-label", getBalletPlanWeekLabel(schoolPlanWeek));
  setText("#school-plan-range", dates[0].slice(5).replace("-", "/") + "–" + dates[6].slice(5).replace("-", "/"));
  qs("#school-plan-prev").disabled = schoolPlanWeek === 0;
  qs("#school-plan-next").disabled = schoolPlanWeek === 1;
  container.replaceChildren();
  container.hidden = !available && !records.length;
  if (container.hidden) return;
  renderBalletPlanWeekTimeline(container, days, records, {
    rooms: SCHOOL_TIMETABLE_ROOMS,
    roomKey: schoolTimetableRoomKey,
    getStatus: schoolTimetableStatus,
  });
  positionDanceWeek(container, dates[0]);
}

function renderSchoolDashboard() {
  renderSchoolBooking();
  const dates = danceDates();
  const completed = danceCompleted("yiruiyun");
  renderTrainingSummary({weekStart: dates[0], weekEnd: dates[6]}, completed, true);
  renderDanceGrowth(getBalletGrowthLevelState(completed));
  renderBalletAchievements(completed);
  const empty = text => `<p class="school-empty">${text}</p>`;
  renderSchoolMembership();
  const upcoming = danceRows("yiruiyun").filter(row => row.label !== "已上课" && balletTrainingCompletedAt(row) > Date.now());
  setText("#school-plan-count", (yiruiyunData ? upcoming.length : "—") + " 约 · " + (schoolBooking?.rules.length ?? "—") + " 规则");
  setText("#school-upcoming-count", `${upcoming.length} 节`);
  qs("#school-upcoming").innerHTML = upcoming.map(row => danceDetail(
    `${formatBalletWeekDate(row.date)} ${row.startTime}–${row.endTime}`, [danceCourseTitle(row), row.teacher, schoolCreditText(row)].filter(Boolean).join(" · ")
  )).join("") || empty(yiruiyunData ? "本周和下周暂无后续个人安排" : "等待同步");
  renderSchoolPlanWeek();
  renderDanceCalendar();
  renderSchoolRecords(completed);
}

function renderDanceDashboard() {
  if (danceStudio === "yiruiyun") return renderSchoolDashboard();
  const dates = danceDates();
  const completed = danceCompleted(danceStudio);
  const expenses = danceExpenses(completed);
  const ready = !!(balletData.dataAsOf || balletData.sync?.lastSuccessAt);
  const bothReady = ready && !!schoolAccountTime();
  const week = completed.filter(row => dates.includes(row.date));
  const packages = schoolAccountTime() ? yiruiyunData?.packages : null;
  const credits = (packages || []).map(p => danceDetail("怡睿韵 · " + p.name,
    `余 ${p.remaining} / ${p.total} 课时`)).join("") || danceDetail("怡睿韵", packages ? "暂无课时包" : "等待同步");
  const metrics = [
    danceAttendanceMetric("本周已上", week, ready, "blue"),
    danceAttendanceMetric("累计已上", completed, ready, "jade"),
    danceWeeklyMetric(expenses, dates, bothReady),
    danceTotalMetric(danceCost(expenses), completed, bothReady),
  ];
  const details = [];
  const achievements = ["classes", "hours"].map(metric => {
    const progress = getBalletAchievementProgress(completed, metric, ready);
    const unit = metric === "hours" ? "小时" : "节";
    const reached = progress.milestones.at(-1);
    return danceDetail(metric === "hours" ? "课时成就" : "课次成就", !ready ? "待同步" : reached
      ? `${reached.tier} ${unit} · ${reached.date}` : `首个目标 ${progress.next} ${unit}`);
  }).join("");
  const cards = (balletData.membership?.cards || []).filter(card => card.cardStatus !== "expired");
  const passes = cards.map(card => danceDetail(card.name || "李俊芭蕾", `${card.cardStatus === "unactivated" ? "未激活 · " : ""}余 ${card.remainingClasses ?? "—"} 节`)).join("");
  details.push(danceTrendPanel(completed), danceTeacherPanel(completed, false),
    dancePanel("综合成就与课程卡", "Milestones", achievements + (passes || danceDetail("李俊芭蕾", "暂无可用卡信息"))
      + credits));
  qs("#dance-metrics").innerHTML = metrics.join("");
  qs("#dance-details").innerHTML = details.join("");
  renderDanceSpending(expenses);
  renderDanceCalendar();
}

function selectDanceStudio(studio) {
  if (danceStudio !== studio) {
    const panel = qs(".ballet-achievements-panel");
    panel.dataset.expanded = "false";
    qs("#ballet-achievement-toggle").setAttribute("aria-expanded", "false");
    setText("#ballet-achievement-toggle", "全部成就");
    schoolTeacher = "";
    schoolCourseType = "";
    qs("#ballet-card-picker").open = false;
    timetableFocus.school.teacher = "";
  }
  danceStudio = studio;
  qs(".ballet-growth-modules").setAttribute("aria-label", studio === "yiruiyun" ? "成长等级与课程预约" : "成长等级与课程等级");
  qs(".ballet-overview-grid").setAttribute("aria-label", studio === "yiruiyun"
    ? "训练概览、课程与课时、成长等级与课程预约" : "训练概览、课程卡、成长等级与课程等级");
  const cardTitle = studio === "yiruiyun" ? "课程与课时" : "课程卡";
  qs(".ballet-membership-card").setAttribute("aria-label", cardTitle);
  setText(".ballet-membership-card h2", cardTitle);
  setText(".ballet-membership-card .eyebrow", studio === "yiruiyun" ? "Courses & Hours" : "Course Card");
  danceWeek = 0;
  schoolPlanWeek = 0;
  danceOverviewFull = false;
  qs("#ballet-view").dataset.studio = studio;
  document.body.dataset.studio = studio;
  qsa("[data-studio-choice]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.studioChoice === studio)));
  refreshButton.title = studio === "yiruiyun" ? "刷新怡睿韵" : studio === "lijun" ? "刷新李俊芭蕾" : "刷新李俊芭蕾和怡睿韵";
  refreshButton.setAttribute("aria-label", refreshButton.title);
}

function renderDanceSources() {
  const stamp = value => value ? formatBalletSessionTimestamp(value).slice(5) : "等待同步";
  const state = getBalletUiState();
  const ballet = balletRefreshUiState?.state === "loading" ? "刷新中"
    : balletRefreshUiState?.state === "error" ? "刷新失败 · 上次课表"
    : state.key === "success" ? stamp(balletData.dataAsOf || balletData.sync?.lastSuccessAt) : state.label;
  const schoolState = danceSourceState();
  const school = schoolState || stamp(yiruiyunData?.dataAsOf);
  const updated = qs("#school-updated");
  updated.textContent = yiruiyunData ? `更新 ${stamp(yiruiyunData.dataAsOf)}` : "数据尚未更新";
  updated.dateTime = yiruiyunData?.dataAsOf || "";
  const status = qs("#school-status");
  const loading = yiruiyunRefresh === "loading";
  const failed = yiruiyunRefresh === "error" || yiruiyunRead === "error" || schoolState === "登录待更新";
  const account = yiruiyunData?.accountStatus;
  status.dataset.state = loading ? "loading" : failed ? "error" : schoolState || account === "error" ? "stale" : "success";
  status.setAttribute("aria-live", loading ? "off" : "polite");
  const accountNote = account === "pending" ? "课时包和出勤更新中"
    : account === "error" ? "课时包和出勤待更新" : "";
  status.textContent = schoolState || (accountNote ? "课表已同步" : "已同步");
  status.title = [schoolRefreshMessage || status.textContent, accountNote,
    schoolAccountTime() && `课时包和出勤更新于 ${stamp(schoolAccountTime())}`].filter(Boolean).join(" · ");
  const alert = qs("#school-alert");
  alert.hidden = loading || (!failed && account !== "error");
  alert.dataset.state = "error";
  if (!alert.hidden) {
    alert.textContent = "怡睿韵 · " + (!failed ? `课表和报名人数已同步，课时包和出勤${schoolAccountTime() ? "仍显示上次数据。" : "暂不可用。"}`
      : schoolState === "登录待更新" ? "校宝登录待更新，已暂停自动重试。"
      : yiruiyunData ? "刷新失败，保留上次成功的数据。" : "暂时无法读取课程数据，请稍后刷新。");
  }
  const sources = [];
  if (danceStudio === "all") sources.push(`<span data-school="lijun">李俊芭蕾 · ${escapeHtml(ballet)}</span>`);
  if (danceStudio === "all") sources.push(`<span data-school="yiruiyun">怡睿韵 · ${escapeHtml(school)}${!schoolState && account === "pending" ? " · " + accountNote : ""}</span>`);
  const node = qs("#dance-sources");
  const html = sources.join("");
  if (node.innerHTML !== html) node.innerHTML = html;
}

function renderBalletHome() {
  const state = getBalletUiState();
  const nextClass = danceNext(danceRows("all"));
  const partial = state.key === "success" && danceSourceState();
  setText("#home-ballet-status", partial ? "部分待更新" : state.label);
  const statusNode = qs("#home-ballet-status");
  if (statusNode) statusNode.dataset.state = partial ? "stale" : state.key;
  qs("#home-ballet-card")?.setAttribute("data-health", partial ? "stale" : state.key);
  const completed = danceCompleted();
  setText("#home-ballet-progress", `已确认 ${completed.length} 节 · ${danceDuration(completed)}`);
  setText("#home-ballet-updated", partial ? "怡睿韵课表待更新" : "查看舞蹈总览");

  if (!nextClass) {
    setText("#home-ballet-next-time", "下一节 · --");
    setText("#home-ballet-next-course", state.key === "success" ? "暂无后续预约" : "等待课程数据");
    const dates = danceDates();
    setText("#home-ballet-next-meta", state.key === "success" ? `本周已上 ${completed.filter(r => dates.includes(r.date)).length} 节` : state.message);
    return;
  }
  const dateText = balletRecordDate(nextClass);
  const time = balletStartTime(nextClass);
  setText("#home-ballet-next-time", `下一节 · ${dateText ? `${Number(dateText.slice(5, 7))}/${Number(dateText.slice(8, 10))}` : "--"} ${time || ""}`.trim());
  setText("#home-ballet-next-course", balletCourseName(nextClass));
  setText(
    "#home-ballet-next-meta",
    [DANCE_STUDIOS[nextClass.school], nextClass.label, balletTeacher(nextClass)].filter(Boolean).join(" · "),
  );
}

function renderBallet() {
  renderDanceSources();
  if (danceStudio !== "lijun") {
    renderDanceDashboard();
    renderBalletHome();
    return;
  }
  const state = getBalletUiState();
  const updatedValue = balletData.dataAsOf || balletData.sync?.lastSuccessAt || "";
  setText(
    "#ballet-updated",
    updatedValue
      ? `更新 ${formatBalletUpdatedAtCompact()}`
      : "数据尚未更新",
  );
  const updatedNode = qs("#ballet-updated");
  if (updatedNode) {
    updatedNode.title = updatedValue ? `完整更新时间：${formatBalletUpdatedAt()}` : "数据尚未更新";
    if (updatedValue) updatedNode.setAttribute("datetime", updatedValue);
    else updatedNode.removeAttribute("datetime");
  }
  setText("#ballet-connection-status", state.label);
  const connectionStatus = qs("#ballet-connection-status");
  if (connectionStatus) connectionStatus.dataset.state = state.key;
  if (balletRefreshUiState) applyBalletRefreshStatus();

  const alert = qs("#ballet-sync-alert");
  const shouldShowAlert = ["auth", "error", "stale"].includes(state.key);
  if (alert) alert.hidden = !shouldShowAlert;
  if (shouldShowAlert) {
    setText("#ballet-sync-alert-title", state.title);
    setText("#ballet-sync-alert-message", state.message);
    if (alert) alert.dataset.state = state.key;
  }

  renderBalletBookingFast();
  renderBalletMembership();
  renderBalletWeek();
  renderBalletGrowth();
  renderBalletAchievements();
  renderBalletManualPlans();
  renderBalletTimetable();
  renderBalletTraining();
  renderBalletHome();
}

function renderHome() {
  const { mainlines, actions, freshness: projectFreshness } = getHomeWorkItems();
  const trustedMainlines = projectFreshness.stale ? [] : mainlines;
  const trustedActions = projectFreshness.stale ? [] : actions;
  const openTodos = getOpenWikiTodos();
  const todayTodos = getTodayWikiTodos(openTodos);
  const token7d = getTokenRange("7d");
  const token1d = getTokenRange("1d");
  const tokenAll = getTokenRange("all");
  const automation = dashboardData.automation || {};

  renderTodayStatus(trustedMainlines, trustedActions, todayTodos, token1d, token7d, automation);
  renderProjectStatusFreshness(projectFreshness);
  const automationStatus = automation.status || copy.waiting;
  const automationTitle = automation.summary
    ? `系统自动化：${automation.summary}`
    : "系统自动化状态：nginx、证书、部署、cron、失败日志和资源快照";
  setText("#last30-source", last30Data.updatedAt ? `${copy.updatedAtShort} ${last30Data.updatedAt}` : copy.syncWaiting);
  renderWeather();

  const syncStatus = getDataSyncStatus();
  setText("#metric-today-execution", `${todayTodos.length} \u4e2a`);
  setText("#metric-today-execution-note", todayTodos[0]?.title || copy.noTodayExecution);
  setText("#metric-sync", syncStatus.label);
  setText("#metric-sync-note", syncStatus.note);
  qs(".metric-sync")?.setAttribute("data-health", syncStatus.health);
  const syncMetric = qs(".metric-sync");
  if (syncMetric) {
    syncMetric.title = syncStatus.items
      .map((item) => `${item.label}: ${item.statusLabel}${item.updatedAt ? ` (${formatSourceUpdatedAt(item.updatedAt)})` : ""}`)
      .join("\n");
  }
  setText("#metric-token-total", formatToken(token7d.total));
  setText("#metric-token-note", `${copy.day1} ${formatToken(token1d.total)}`);
  setText("#metric-automation", automationStatus || "--");
  setText("#metric-automation-note", automation.lastRun || copy.sync);
  setTitle(".metric-data", automationTitle);
  const automationHealth = getAutomationHealth(automationStatus);
  qs(".metric-data")?.setAttribute("data-health", automationHealth);
  qs("#system-panel")?.setAttribute("data-health", automationHealth);
  renderMarketIndices();
  setText("#mini-token-1d", formatToken(token1d.total));
  setText("#mini-token-7d", formatToken(token7d.total));
  setText("#mini-token-all", formatToken(tokenAll.total));
  setText("#mini-token-updated", getTokenUsage().updatedAt ? `${copy.updatedAtShort} ${getTokenUsage().updatedAt}` : copy.syncWaiting);
  setText(
    "#home-token-activity-updated",
    getTokenUsage().updatedAt ? `${copy.updatedAtShort} ${getTokenUsage().updatedAt}` : copy.syncWaiting,
  );
  const homeActivityChart = qs("#home-token-activity-chart");
  if (homeActivityChart) {
    homeActivityChart.replaceChildren(createTokenActivityChart(getTokenUsage().activity));
  }
  updateSidebarTokenSummary("7d");

  clearAndFill(qs("#action-list"), createTask, actions);
  const systemItems = dashboardData.system || [];
  clearAndFill(qs("#system-list"), createSystemItem, systemItems);
  setText("#project-version", projectMetaData.versionLabel || "v--");
  setText("#project-version-note", projectMetaData.deployNote || projectMetaData.updatedAt || copy.sync);
  clearAndFill(qs("#project-update-list"), createProjectUpdateItem, (projectMetaData.recentUpdates || []).slice(0, 4));
  renderBalletHome();
  renderWikiTodos(openTodos);
  renderLast30Column("today", "#last30-today-list");
  renderLast30Column("week", "#last30-week-list");
  renderLast30Column("mainlines", "#last30-mainline-list");
}

let cloudSnapshot;
let cloudReadFailed = false;
let cloudStatusRequest = null;

function refreshCloudStatus() {
  if (cloudStatusRequest) return cloudStatusRequest;
  cloudStatusRequest = readJson(CLOUD_STATUS_URL, null, null, { force: true })
    .then((snapshot) => {
      cloudReadFailed = !parseBalletSessionTimestamp(snapshot?.updatedAt);
      if (!cloudReadFailed) cloudSnapshot = snapshot;
      renderCloudStatus();
    })
    .finally(() => { cloudStatusRequest = null; });
  return cloudStatusRequest;
}

function describeSchoolpal(data, outdated, now) {
  if (data?.status === "stopped") {
    const reason = {
      network: "网络连接失败或请求超时",
      verification: "账号、机构或接口返回结果未通过验证",
      response: "课表返回格式异常",
    }[data.reason] || "本次检查未通过";
    return ["检查失败", "error", `${reason}，观察已停止，不再重试。`];
  }
  if (data?.status === "interrupted") {
    return ["观察中断", "error", "观察任务已停止，未收到正常结束记录。请检查服务器任务。"];
  }
  if (data?.status === "completed") return ["观察结束", "success", "已完成计划观察，后续不再检查。"];
  if (outdated || data?.status !== "running" || !data.lastSuccessAt) {
    return ["状态待确认", "stale", "未收到最新状态，暂时无法确认校宝会话是否有效。"];
  }
  if (now - Date.parse(data.lastSuccessAt) > data.intervalSeconds * 1000 + 120000) {
    return ["检查超时", "error", "已超过预计检查时间 2 分钟，仍未收到本轮结果。"];
  }
  return ["正常运行", "success", "每小时只检查登录与固定日期课表，失败即停。进入舞蹈页和手动刷新使用独立的校宝同步任务。"];
}

function renderCloudStatus(now = new Date()) {
  if (!cloudSnapshot && !cloudReadFailed) return;
  if (getActiveView() === "ballet") renderDanceSources();
  const outdated = cloudReadFailed || now - Date.parse(cloudSnapshot.updatedAt) > 180000;
  const data = cloudSnapshot?.schoolpal;
  const [label, tone, message] = describeSchoolpal(data, outdated, now);
  const warning = tone !== "success";
  const nav = qs(".nav-cloud");
  nav.dataset.alert = warning ? tone : "";
  setText(".nav-cloud small", warning ? `校宝${label}` : "服务器自动化");
  const alert = qs("#cloud-probe-alert");
  alert.hidden = !warning;
  alert.dataset.state = tone;
  alert.textContent = `校宝${label} · 查看`;
  qs("#cloud-runtime-pill").hidden = warning;
  qs("#schoolpal-card").dataset.state = tone;
  const status = qs("#schoolpal-status");
  status.dataset.state = tone;
  if (status.textContent !== label) status.textContent = label;
  setText("#schoolpal-note", message);
  const syncLabel = { success: "最近一次成功", auth: "需更新登录，已暂停", error: "最近一次失败，保留上次数据" };
  setText("#school-course-health", `课程同步 · ${outdated ? "状态待确认" : syncLabel[data?.courseSync] || "等待首次同步"}`);
  const stamp = formatBalletSessionTimestamp;
  setText("#schoolpal-duration", data?.samples ? formatBalletVerifiedDuration(data.verifiedSeconds) : "--");
  setText("#schoolpal-started", stamp(data?.startedAt));
  setText("#schoolpal-last", stamp(data?.lastSuccessAt));
  setText("#schoolpal-interval", data?.intervalSeconds === 3600 ? "每小时一次"
    : data ? `每 ${data.intervalSeconds / 60} 分钟` : "--");
  let next = "--";
  if (data?.status === "running" && data.lastSuccessAt && !outdated) {
    const target = Date.parse(data.lastSuccessAt) + data.intervalSeconds * 1000;
    const delta = target - now;
    next = data.plannedEndAt && target >= Date.parse(data.plannedEndAt) ? "等待结束"
      : `${stamp(new Date(target).toISOString())} · ${delta > 0 ? formatBalletSessionCountdown(delta) + "后" : "等待结果"}`;
  }
  setText("#schoolpal-next", next);
  setText("#schoolpal-samples", data ? `成功 ${data.samples} 次` : "成功次数 --");
  setText("#schoolpal-end", data?.endedAt ? `实际结束 ${stamp(data.endedAt)}`
    : data?.plannedEndAt === null ? "不设截止时间" : `计划结束 ${stamp(data?.plannedEndAt)}`);
  setText("#schoolpal-updated", `${outdated ? "状态未更新" : "状态更新"} ${stamp(cloudSnapshot?.updatedAt)}`);
}

function renderCloud() {
  renderSchoolBooking();
  const automation = dashboardData.automation || {};
  const automationStatus = automation.status || copy.waiting;
  const automationHealth = getAutomationHealth(automationStatus);
  qs("#system-panel")?.setAttribute("data-health", automationHealth);

  const cloudSystemItems = [
    {
      key: "host",
      name: "Host",
      value: "124.156.230.138",
      note: "ubuntu / Tencent Cloud",
    },
    {
      key: "site",
      name: "站点",
      value: "dash / blog",
      note: "dash.maxnow.cn / blog.maxnow.cn",
    },
    ...(dashboardData.system || []),
  ];
  clearAndFill(qs("#cloud-system-list"), createCloudSystemItem, cloudSystemItems);
  renderCloudStatus();
  renderBalletBookingFast();
  renderBalletSessionExperiment();
}

function createRangeButton(range) {
  const button = document.createElement("button");
  button.className = "range-tab";
  button.type = "button";
  button.dataset.range = range.key;
  button.textContent = range.label;
  button.addEventListener("click", () => {
    activeTokenRange = range.key;
    renderTokens();
  });
  return button;
}

function renderTokens() {
  const usage = getTokenUsage();
  const ranges = usage.ranges || [];
  const range = getTokenRange();

  renderTopbarDataStatus(
    "token",
    tokenUsageData,
    usage.updatedAt,
    "#token-updated",
    "#token-connection-status",
  );
  const rangeTabs = qs("#token-ranges");
  if (rangeTabs && shouldRenderRangeTabs(rangeTabs, ranges)) {
    rangeTabs.replaceChildren(...ranges.map(createRangeButton));
  }

  qsa(".range-tab").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.range === range.key);
  });
  if (qs("#tokens-view")?.classList.contains("is-active")) {
    updateSidebarTokenSummary(range.key);
  }

  renderSourceUpdates(usage.sourceUpdates || []);
  setText("#token-total", formatToken(range.total));
  setText("#token-input", formatToken(range.input));
  setText("#token-output", formatToken(range.output));
  setText("#token-cache", formatToken(range.cacheRead));
  setText("#token-cache-hit", formatPercent(range.cacheHitRate));
  setText("#token-cost", formatCost(range.cost));
  setText("#token-active-time", formatActiveDuration(range.activeSeconds));

  clearAndFill(qs("#token-sources"), createSourceItem, usage.sources || []);
  clearAndFill(qs("#token-models"), createModelItem, usage.models || []);
  clearAndFill(qs("#token-sessions"), createSessionItem, usage.sessions || []);

  const trendChart = qs("#token-trend-chart");
  if (trendChart) {
    trendChart.innerHTML = createLineChart(usage.daily || [], {
      key: "total",
      title: "最近 30 天 Token 用量",
      unit: "",
      stroke: "#2688e8",
      width: getChartRenderWidth(trendChart),
      formatter: formatToken,
      yFormatter: formatToken,
    });
  }
}

function tokenActivityCellTitle(cell) {
  const dateLabel = formatDateLabel(cell.date);
  if (cell.isEmpty) return `${dateLabel} ${copy.noData}`;
  const runs = cell.runs ? ` / ${cell.runs} runs` : "";
  return `${dateLabel} ${formatToken(cell.total)}${runs}`;
}

function createTokenActivityChart(activity = {}, options = {}) {
  if (!activity.cells?.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = copy.noData;
    return empty;
  }

  const chart = document.createElement("div");
  chart.className = "token-activity-scroll";
  if (options.compact) chart.classList.add("is-compact");
  chart.style.setProperty("--activity-column-count", String(activity.columnCount || 1));
  chart.style.setProperty("--activity-row-count", String(activity.rowCount || 7));

  const months = document.createElement("div");
  months.className = "token-activity-months";
  (activity.months || []).forEach((month) => {
    const label = document.createElement("span");
    label.textContent = month.label;
    label.style.gridColumn = `${month.start} / span ${month.span}`;
    label.style.gridRow = "1";
    months.appendChild(label);
  });

  const grid = document.createElement("div");
  grid.className = "token-activity-grid";
  grid.setAttribute("role", "img");
  grid.setAttribute("aria-label", "Token activity by day");
  activity.cells.forEach((cell) => {
    const block = document.createElement("span");
    const title = tokenActivityCellTitle(cell);
    block.className = "token-activity-cell";
    block.dataset.level = String(cell.level || 0);
    block.style.gridColumn = String((cell.column || 0) + 1);
    block.style.gridRow = String((cell.row || 0) + 1);
    block.title = title;
    block.setAttribute("aria-label", title);
    if (cell.isEmpty) block.dataset.empty = "true";
    if (cell.isToday) block.classList.add("is-today");
    grid.appendChild(block);
  });

  chart.append(months, grid);
  return chart;
}

function normalizeSourceUpdatedAt(value) {
  const text = String(value || "").replace("T", " ").replace(/\+\d{2}:\d{2}$/, "").trim();
  return text ? text.slice(0, 16) : "";
}

function formatSourceUpdatedAt(value) {
  const text = normalizeSourceUpdatedAt(value);
  return text || copy.syncWaiting;
}

function sourceUpdatedAtFreshness(value, now = new Date()) {
  const date = parseLocalDateTime(normalizeSourceUpdatedAt(value));
  if (!date) return "unknown";
  const diffHours = (now.getTime() - date.getTime()) / (60 * 60 * 1000);
  if (diffHours < 0 || diffHours <= 2) return "fresh";
  if (diffHours <= 24) return "today";
  if (diffHours <= 72) return "stale";
  return "old";
}

function createSourceUpdateItem(source) {
  const item = document.createElement("div");
  item.className = "token-source-update-item";
  item.dataset.tone = source.tone || "blue";
  item.dataset.freshness = sourceUpdatedAtFreshness(source.updatedAt);
  const fullTime = normalizeSourceUpdatedAt(source.updatedAt);
  if (fullTime) item.title = `${source.label || "Source"} \u6700\u540e\u540c\u6b65 ${fullTime}`;

  const label = document.createElement("span");
  label.textContent = source.label || "Source";
  const time = document.createElement("strong");
  time.textContent = formatSourceUpdatedAt(source.updatedAt);
  if (fullTime) time.setAttribute("aria-label", `\u6700\u540e\u540c\u6b65 ${fullTime}`);

  item.append(label, time);
  return item;
}

function renderSourceUpdates(items) {
  const container = qs("#token-source-updates");
  if (!container) return;
  container.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "token-source-update-item is-empty";
    empty.textContent = copy.syncWaiting;
    container.appendChild(empty);
    return;
  }
  items.forEach((item) => container.appendChild(createSourceUpdateItem(item)));
}

function createModelItem(model) {
  const article = document.createElement("article");
  article.className = "model-item";
  article.dataset.tone = getTone(model.name || "model");
  article.innerHTML = `
    <div class="model-row">
      <strong></strong>
      <span></span>
    </div>
    <div class="model-meter"><span></span></div>
  `;
  article.querySelector("strong").textContent = model.name || "Model";
  article.querySelector(".model-row span").textContent = formatToken(model.total);
  article.querySelector(".model-meter span").style.width = `${Math.min(model.share || 0, 100)}%`;
  return article;
}

function createSourceItem(source) {
  const article = document.createElement("article");
  article.className = "token-source-item";
  article.dataset.tone = source.tone || "blue";
  article.innerHTML = `
    <div>
      <span></span>
      <strong></strong>
    </div>
    <small></small>
  `;
  article.querySelector("span").textContent = source.label || "Source";
  article.querySelector("strong").textContent = formatToken(source.total);
  const sourceDuration = source.activeSeconds ? ` / ${formatActiveDuration(source.activeSeconds)}` : "";
  article.querySelector("small").textContent = `${formatCost(source.cost)} / ${source.runs || 0} runs${sourceDuration}`;
  return article;
}

function createDailyBar(day) {
  const article = document.createElement("article");
  article.className = "token-bar";
  const max = Math.max(...(getTokenUsage().daily || []).map((item) => item.total || 0), 1);
  article.innerHTML = `
    <span></span>
    <div class="bar-track"><span></span></div>
    <strong></strong>
  `;
  article.querySelector("span").textContent = day.label || day.date || "";
  article.querySelector(".bar-track span").style.width = `${Math.max(4, ((day.total || 0) / max) * 100)}%`;
  article.querySelector("strong").textContent = formatToken(day.total);
  return article;
}

function createSessionItem(session) {
  const article = document.createElement("article");
  article.className = "session-item";
  article.dataset.tone = getTone(session.model || session.label || "session");
  const timestamp = String(session.timestamp || "");
  const timeLabel = timestamp.includes("T") ? timestamp.slice(5, 16).replace("T", " ") : timestamp.slice(5, 16);
  const title = session.runs > 1 || !timeLabel ? session.label || "OpenClaw session" : `${session.label || "OpenClaw"} ${timeLabel}`;
  article.innerHTML = `
    <div class="session-main">
      <strong></strong>
      <small></small>
    </div>
    <div class="session-meta">
      <span></span>
      <strong></strong>
    </div>
  `;
  article.querySelector(".session-main strong").textContent = title;
  article.querySelector(".session-main small").textContent = [session.model, session.runId ? `#${String(session.runId).slice(0, 8)}` : ""].filter(Boolean).join(" · ");
  const duration = session.activeSeconds ? formatActiveDuration(session.activeSeconds) : "";
  article.querySelector(".session-meta span").textContent = session.runs > 1
    ? [`${session.runs} runs`, duration].filter(Boolean).join(" · ")
    : [formatCost(session.cost || 0), duration].filter(Boolean).join(" · ");
  article.querySelector(".session-meta strong").textContent = formatToken(session.total);
  return article;
}

async function readJson(url, fallback, sourceKey, { force = false } = {}) {
  const controller = new AbortController();
  const timeoutMs = sourceKey === "ballet" ? 45000 : DATA_REQUEST_TIMEOUT_MS;
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { cache: force ? "no-store" : "default", signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (sourceKey) {
      saveLastGood(sourceKey, data);
      updateBrowserDataHealth(sourceKey, data);
      if (sourceKey === "ballet" && balletRefreshUiState?.snapshotReadFailed && browserDataHealth.get("ballet")?.status === "fresh") {
        balletRefreshUiState = null;
        refreshButton.dataset.state = "success";
      }
    }
    return data;
  } catch (error) {
    const cached = sourceKey ? readLastGood(sourceKey) : null;
    const data = cached || fallback;
    if (sourceKey) updateBrowserDataHealth(sourceKey, data, error.message || String(error));
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

async function readWikiTodo(options = {}) {
  const data = await readJson(WIKI_TODO_URL, fallbackWikiTodo, "wiki", options);
  const health = browserDataHealth.get("wiki");
  wikiTodoError = health?.status === "failed"
    ? health.updatedAt
      ? "请求失败，正在展示最后一次成功数据"
      : "请求失败，当前没有可用数据"
    : "";
  return data;
}

function getActiveView() {
  return document.body.dataset.view || "home";
}

function renderActiveView() {
  const view = getActiveView();
  if (view === "home") renderHome();
  if (view === "cloud") renderCloud();
  if (view === "tokens") renderTokens();
  if (view === "ballet") renderBallet();
  if (view === "ricky") renderRicky();
  if (view === "life") renderLife();
}

const dataSources = {
  dashboard: {
    load: (options) => readJson(DATA_URL, window.MAXNOW_DASHBOARD_DATA || fallbackData, "weather", options),
    assign: (data) => { dashboardData = data; },
  },
  last30: {
    load: (options) => readJson(LAST30_URL, window.MAXNOW_LAST30_DATA || fallbackLast30, "last30", options),
    assign: (data) => { last30Data = data; },
  },
  wiki: {
    load: (options) => readWikiTodo(options),
    assign: (data) => { wikiTodoData = data; },
  },
  market: {
    load: (options) => readJson(MARKET_INDICES_URL, window.MAXNOW_MARKET_INDICES_DATA || fallbackMarketIndices, "market", options),
    assign: (data) => { marketIndicesData = data; },
  },
  version: {
    load: (options) => readJson(PROJECT_META_URL, window.MAXNOW_PROJECT_META_DATA || fallbackProjectMeta, "version", options),
    assign: (data) => { projectMetaData = data; },
  },
  roadmap: {
    load: (options) => readJson(PROJECT_STATUS_URL, window.MAXNOW_PROJECT_STATUS_DATA || fallbackProjectStatus, "roadmap", options),
    assign: (data) => { projectStatusData = data; },
  },
  ballet: {
    load: (options) => readJson(BALLET_URL, window.MAXNOW_BALLET_DATA || fallbackBallet, "ballet", options),
    assign: (data) => { balletData = data; },
  },
  yiruiyun: {
    load: (options) => readJson("./data/yiruiyun.json", null, null, options),
    assign: assignYiruiyun,
  },
  "ballet-session": {
    load: (options) => readJson(BALLET_SESSION_URL, window.MAXNOW_BALLET_SESSION_DATA || fallbackBalletSession, "ballet-session", options),
    assign: (data) => { balletSessionData = data; },
  },
  "school-booking": {
    load: (options) => readJson("./data/yiruiyun-booking.json", null, null, options),
    assign: (data) => { schoolBooking = Array.isArray(data?.rules) && data.rules.length === 3 ? data : null; },
  },
  "ballet-booking-fast": {
    load: (options) => readJson(BALLET_BOOKING_FAST_URL, window.MAXNOW_BALLET_BOOKING_FAST_DATA || fallbackBalletBookingFast, "ballet-booking-fast", options),
    assign: (data) => { balletBookingFastData = data; },
  },
  token: {
    load: (options) => readJson(TOKEN_USAGE_URL, window.MAXNOW_TOKEN_USAGE_DATA || fallbackTokenUsage, "token", options),
    assign: (data) => { tokenUsageData = data; },
  },
  openclaw: {
    load: (options) => readJson(OPENCLAW_USAGE_URL, window.MAXNOW_OPENCLAW_USAGE_DATA || fallbackOpenclawUsage, null, options),
    assign: (data) => { openclawUsageData = data; },
  },
  ricky: {
    load: (options) => readJson(RICKY_URL, window.MAXNOW_RICKY_DATA || fallbackRicky, "ricky", options),
    assign: (data) => { rickyData = data; },
  },
  life: {
    load: (options) => readJson(LIFE_FOODS_URL, window.MAXNOW_LIFE_FOODS_DATA || fallbackLifeFoods, "life", options),
    assign: (data) => { lifeFoodsData = data; },
  },
};

const VIEW_DATA_SOURCES = {
  home: ["dashboard", "last30", "wiki", "market", "version", "roadmap", "ballet", "yiruiyun", "token", "openclaw"],
  ballet: ["ballet", "ballet-session", "ballet-booking-fast", "yiruiyun", "school-booking"],
  cloud: ["dashboard", "ballet", "ballet-session", "ballet-booking-fast", "school-booking"],
  tokens: ["token", "openclaw"],
  ricky: ["ricky"],
  life: ["life"],
};
let dataRenderFrame = 0;

function scheduleDataRender(key) {
  if (!VIEW_DATA_SOURCES[getActiveView()]?.includes(key) || dataRenderFrame) return;
  dataRenderFrame = requestAnimationFrame(() => {
    dataRenderFrame = 0;
    renderActiveView();
  });
}

function restoreCachedView(view) {
  for (const key of VIEW_DATA_SOURCES[view] || []) {
    if (dataSourcePromises.has(key)) continue;
    const cacheKey = key === "dashboard" ? "weather" : key;
    const data = readLastGood(cacheKey);
    if (!data || typeof data !== "object" || Array.isArray(data)) continue;
    dataSources[key].assign(data);
    updateBrowserDataHealth(cacheKey, data);
    const health = browserDataHealth.get(cacheKey);
    if (health?.status === "fresh") {
      health.status = "cached";
      health.statusLabel = "缓存待校验";
    }
  }
}

function loadDataSource(key, { force = false } = {}) {
  const cached = dataSourcePromises.get(key);
  if (cached && (cached.pending || (!force && Date.now() - cached.requestedAt < DATA_SOURCE_REUSE_MS))) {
    return cached.promise;
  }
  const source = dataSources[key];
  if (!source) return Promise.resolve(null);
  const promise = source.load({ force }).then((data) => {
    source.assign(data);
    scheduleDataRender(key);
    return data;
  }).finally(() => {
    dataSourcePromises.get(key).pending = false;
  });
  dataSourcePromises.set(key, { promise, requestedAt: Date.now(), pending: true });
  return promise;
}

function loadDataSources(keys, options = {}) {
  return Promise.all(keys.map((key) => loadDataSource(key, options)));
}

async function loadHomeData(options = {}) {
  await Promise.all([
    loadDataSources(["dashboard", "last30", "wiki", "market", "version", "roadmap", "ballet", "yiruiyun"], options),
    loadTokenData(options),
  ]);
  updateClock();
}

async function loadTokenData(options = {}) {
  await loadDataSource("token", options);
  if (!Array.isArray(tokenUsageData.days) || !tokenUsageData.days.length) {
    await loadDataSource("openclaw", options);
  }
  if (getActiveView() !== "tokens") updateSidebarTokenSummary("7d");
}

function loadBalletData(options = {}) {
  return loadDataSources(VIEW_DATA_SOURCES.ballet, options);
}

function loadCloudData(options = {}) {
  return Promise.all([
    loadDataSources(["dashboard", "ballet", "ballet-session", "ballet-booking-fast", "school-booking"], options),
    refreshCloudStatus(),
  ]);
}

function loadStylesheetOnce(id, url) {
  if (document.getElementById(id)) return Promise.resolve();
  return new Promise((resolve) => {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = url;
    link.onload = resolve;
    link.onerror = resolve;
    document.head.appendChild(link);
  });
}

function loadScriptOnce(id, url) {
  if (document.getElementById(id)) return Promise.resolve();
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.id = id;
    script.src = url;
    script.onload = resolve;
    script.onerror = resolve;
    document.body.appendChild(script);
  });
}

async function ensureRickyMapAssets() {
  if (window.L) return window.L;
  if (!leafletPromise) {
    leafletPromise = Promise.all([
      loadStylesheetOnce("leaflet-css", LEAFLET_CSS_URL),
      loadScriptOnce("leaflet-js", LEAFLET_JS_URL),
    ]).then(() => window.L || null);
  }
  return leafletPromise;
}

async function loadRickyData({ force = false } = {}) {
  await loadDataSource("ricky", { force });
  if (getMappableRickyPlaces(rickyData.places || []).length) {
    await ensureRickyMapAssets();
  }
}

async function loadLifeData({ force = false } = {}) {
  await loadDataSource("life", { force });
}

async function loadViewData(view = getActiveView(), options = {}) {
  if (view === "home") await loadHomeData(options);
  if (view === "tokens") await loadTokenData(options);
  if (view === "ballet") await loadBalletData(options);
  if (view === "cloud") await loadCloudData(options);
  if (view === "ricky") await loadRickyData(options);
  if (view === "life") await loadLifeData(options);
  if (getActiveView() === view) {
    renderActiveView();
    if (view === "ballet") scheduleBalletWeekCoverWarmup();
  }
}

async function loadData(options = {}) {
  const view = getActiveView();
  await loadViewData(view, options);
}

let balletRefreshPromise = null;
let balletAutoRefreshStarted = false;
let balletRefreshUiState = null;

function balletRefreshDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  return total >= 60 ? `${Math.floor(total / 60)} 分 ${total % 60} 秒` : `${total} 秒`;
}

function setBalletRefreshStatus(state, message, elapsedSeconds = 0) {
  balletRefreshUiState = state === "success" ? null : { state, message, elapsedSeconds };
  applyBalletRefreshStatus({ state, message, elapsedSeconds });
  if (getActiveView() === "ballet") renderDanceSources();
}

function applyBalletRefreshStatus(value = balletRefreshUiState) {
  if (!value) return;
  const { state, message, elapsedSeconds } = value;
  const node = qs("#ballet-connection-status");
  if (!node) return;
  node.hidden = false;
  node.dataset.state = state;
  node.setAttribute("aria-live", state === "loading" ? "off" : "polite");
  node.textContent = state === "loading" ? `刷新中 ${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, "0")}` : state === "success" ? "已同步" : "刷新失败";
  node.title = message;
  node.setAttribute("aria-label", message);
}

async function requestBalletRefresh(method = "GET", studio = "lijun") {
  const response = await fetch(studio === "yiruiyun" ? "/api/yiruiyun/refresh" : "/api/ballet/refresh", {
    method,
    credentials: "same-origin",
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    ...(method === "POST" ? {
      headers: { "Content-Type": "application/json", "X-MaxNow-Refresh": "1" },
      body: "{}",
    } : {}),
  });
  if (response.status === 401) throw new Error("登录已过期，请重新登录后刷新。");
  if (!response.ok) throw new Error("暂时无法连接同步服务，仍显示上次成功的数据。");
  return response.json();
}

async function refreshYiruiyun() {
  yiruiyunRefresh = "loading";
  schoolRefreshStart = Date.now();
  schoolRefreshMessage = "正在更新怡睿韵课表和报名人数";
  renderDanceSources();
  const timer = setInterval(renderDanceSources, 1000);
  try {
    let result = await requestBalletRefresh("POST", "yiruiyun");
    if (result.status === "running" && Number.isFinite(Date.parse(result.startedAt))) schoolRefreshStart = Date.parse(result.startedAt);
    const deadline = Date.now() + 360000;
    while (result.status === "running" && Date.now() < deadline) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      result = await requestBalletRefresh("GET", "yiruiyun");
    }
    if (result.status !== "success") throw new Error("同步失败");
    await dataSourcePromises.get("yiruiyun")?.promise;
    await loadDataSources(["yiruiyun", "school-booking"], { force: true });
    if (yiruiyunRead !== "success") await loadDataSource("yiruiyun", { force: true });
    if (yiruiyunRead !== "success" || yiruiyunData?.schemaVersion !== 2) throw new Error("同步后页面读取失败");
    yiruiyunRefresh = "success";
    schoolRefreshMessage = `怡睿韵课表和报名人数已同步，用时 ${balletRefreshDuration(result.durationSeconds)}`;
  } catch (error) {
    yiruiyunRefresh = "error";
    schoolRefreshMessage = error.message || "刷新失败";
  } finally {
    clearInterval(timer);
  }
  renderDanceSources();
}

let danceRefreshPromise = null;
function refreshDance(studio) {
  if (danceRefreshPromise) return danceRefreshPromise;
  refreshButton.disabled = true;
  refreshButton.dataset.state = "loading";
  refreshButton.setAttribute("aria-busy", "true");
  danceRefreshPromise = Promise.allSettled([
    studio !== "lijun" && refreshYiruiyun(),
    studio !== "yiruiyun" && refreshBalletData(),
  ]).then(results => {
    const failed = results.some(result => result.status === "rejected")
      || (studio !== "lijun" && yiruiyunRefresh === "error")
      || (studio !== "yiruiyun" && balletRefreshUiState?.state === "error");
    refreshButton.dataset.state = failed ? "error" : "success";
  }).finally(() => {
    refreshButton.disabled = false;
    refreshButton.removeAttribute("aria-busy");
    danceRefreshPromise = null;
  });
  return danceRefreshPromise;
}

function refreshBalletData() {
  if (balletRefreshPromise) return balletRefreshPromise;
  balletRefreshPromise = (async () => {
    let startedAt = Date.now();
    const updateElapsed = () => setBalletRefreshStatus("loading", "正在同步芭蕾整体数据，完成后恢复为已同步。", Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    updateElapsed();
    const elapsedTimer = setInterval(updateElapsed, 1000);
    try {
      let result = await requestBalletRefresh("POST");
      if (result.status === "running" && Number.isFinite(Date.parse(result.startedAt))) startedAt = Date.parse(result.startedAt);
      const deadline = Date.now() + 360000;
      while (result.status === "running" && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        result = await requestBalletRefresh();
      }
      // Also reload safe failure metadata, while retaining the last-good content.
      await loadDataSources(["ballet", "ballet-session", "ballet-booking-fast"], { force: true });
      if (result.status === "running") throw new Error("同步等待超过 6 分钟，请稍后重试；仍显示上次成功的数据。");
      if (result.status === "idle") throw new Error("同步服务已重启，请重新刷新；仍显示上次成功的数据。");
      if (result.status !== "success") throw new Error(result.message || "同步等待超时，仍显示上次成功的数据。");
      if (browserDataHealth.get("ballet")?.status === "failed") {
        await loadDataSource("ballet", { force: true });
        if (browserDataHealth.get("ballet")?.status === "failed") {
          setBalletRefreshStatus("error", "服务器同步已完成，但页面数据读取失败，请再刷新一次。");
          balletRefreshUiState.snapshotReadFailed = true;
          return;
        }
      }
      clearInterval(elapsedTimer);
      const duration = balletRefreshDuration(result.durationSeconds ?? (Date.now() - startedAt) / 1000);
      const message = `课程卡、预约、上课记录和课表已更新。用时 ${duration}。`;
      setBalletRefreshStatus("success", message);
    } catch (error) {
      clearInterval(elapsedTimer);
      setBalletRefreshStatus("error", error.message || "刷新失败，仍显示上次成功的数据。");
    } finally {
      clearInterval(elapsedTimer);
      balletRefreshPromise = null;
    }
  })();
  return balletRefreshPromise;
}

function setView(view) {
  hideBalletCourseTooltip();
  if (view === "dance") view = "ballet";
  const nextView = ["home", "tokens", "ballet", "cloud"].includes(view) ? view : "home";
  document.body.dataset.view = nextView;
  restoreCachedView(nextView);
  qsa("[data-view-panel]").forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.viewPanel === nextView);
  });
  qsa("[data-view]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === nextView);
  });
  if (viewTitle) {
    viewTitle.textContent =
      nextView === "tokens"
        ? copy.tokenTitle
        : nextView === "ballet"
          ? copy.balletTitle
        : nextView === "ricky"
          ? copy.rickyTitle
          : nextView === "life"
            ? copy.lifeTitle
            : nextView === "cloud"
              ? copy.cloudTitle
              : copy.today;
  }
  if (nextView === "home") requestAnimationFrame(renderHome);
  if (nextView === "cloud") requestAnimationFrame(renderCloud);
  if (nextView === "ballet") {
    requestAnimationFrame(renderBallet);
    watchSchoolBackground();
  }
  if (nextView === "ricky") requestAnimationFrame(renderRicky);
  if (nextView === "life") requestAnimationFrame(renderLife);
  if (nextView === "tokens") requestAnimationFrame(() => requestAnimationFrame(renderTokens));
  loadViewData(nextView);
  refreshButton.title = "刷新页面数据";
  refreshButton.setAttribute("aria-label", refreshButton.title);
  if (nextView === "ballet") selectDanceStudio("all");
  if (nextView === "ballet" && !balletAutoRefreshStarted) {
    balletAutoRefreshStarted = true;
    refreshDance("all");
  }
  if (nextView !== "tokens") updateSidebarTokenSummary("7d");
  if (location.hash !== `#${nextView}`) location.hash = nextView;
  window.scrollTo({ top: 0, behavior: "auto" });
}

const lunarMonths = [
  "\u6b63\u6708",
  "\u4e8c\u6708",
  "\u4e09\u6708",
  "\u56db\u6708",
  "\u4e94\u6708",
  "\u516d\u6708",
  "\u4e03\u6708",
  "\u516b\u6708",
  "\u4e5d\u6708",
  "\u5341\u6708",
  "\u51ac\u6708",
  "\u814a\u6708",
];

const lunarDays = [
  "",
  "\u521d\u4e00",
  "\u521d\u4e8c",
  "\u521d\u4e09",
  "\u521d\u56db",
  "\u521d\u4e94",
  "\u521d\u516d",
  "\u521d\u4e03",
  "\u521d\u516b",
  "\u521d\u4e5d",
  "\u521d\u5341",
  "\u5341\u4e00",
  "\u5341\u4e8c",
  "\u5341\u4e09",
  "\u5341\u56db",
  "\u5341\u4e94",
  "\u5341\u516d",
  "\u5341\u4e03",
  "\u5341\u516b",
  "\u5341\u4e5d",
  "\u4e8c\u5341",
  "\u5eff\u4e00",
  "\u5eff\u4e8c",
  "\u5eff\u4e09",
  "\u5eff\u56db",
  "\u5eff\u4e94",
  "\u5eff\u516d",
  "\u5eff\u4e03",
  "\u5eff\u516b",
  "\u5eff\u4e5d",
  "\u4e09\u5341",
];

const lunarHolidayMap = {
  "\u6b63\u6708-\u521d\u4e00": "\u6625\u8282",
  "\u6b63\u6708-\u5341\u4e94": "\u5143\u5bb5\u8282",
  "\u4e8c\u6708-\u521d\u4e8c": "\u9f99\u62ac\u5934",
  "\u4e94\u6708-\u521d\u4e94": "\u7aef\u5348\u8282",
  "\u4e03\u6708-\u521d\u4e03": "\u4e03\u5915",
  "\u516b\u6708-\u5341\u4e94": "\u4e2d\u79cb\u8282",
  "\u4e5d\u6708-\u521d\u4e5d": "\u91cd\u9633\u8282",
  "\u814a\u6708-\u521d\u516b": "\u814a\u516b\u8282",
};

function normalizeLunarMonth(value) {
  const text = String(value || "").replace(/^\u95f0/, "");
  const numeric = Number.parseInt(text, 10);
  return Number.isFinite(numeric) && lunarMonths[numeric - 1] ? lunarMonths[numeric - 1] : text;
}

function normalizeLunarDay(value) {
  const text = String(value || "");
  const numeric = Number.parseInt(text, 10);
  return Number.isFinite(numeric) && lunarDays[numeric] ? lunarDays[numeric] : text;
}

function getLunarParts(date) {
  try {
    const parts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      month: "long",
      day: "numeric",
    }).formatToParts(date);
    return {
      month: normalizeLunarMonth(parts.find((part) => part.type === "month")?.value),
      day: normalizeLunarDay(parts.find((part) => part.type === "day")?.value),
    };
  } catch (error) {
    return { month: "", day: "" };
  }
}

function formatLunarDate(date) {
  const lunar = getLunarParts(date);
  return lunar.month && lunar.day ? `\u519c\u5386 ${lunar.month}${lunar.day}` : "\u519c\u5386 --";
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function isSameDay(first, second) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function getNthWeekdayOfMonth(year, monthIndex, weekday, nth) {
  const date = new Date(year, monthIndex, 1);
  const offset = (weekday - date.getDay() + 7) % 7;
  date.setDate(1 + offset + (nth - 1) * 7);
  return date;
}

function getHolidayLabels(date) {
  const labels = [];
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const fixedHolidayMap = {
    "1-1": "\u5143\u65e6",
    "2-14": "\u60c5\u4eba\u8282",
    "3-8": "\u5987\u5973\u8282",
    "5-1": "\u52b3\u52a8\u8282",
    "6-1": "\u513f\u7ae5\u8282",
    "10-1": "\u56fd\u5e86\u8282",
    "12-25": "\u5723\u8bde\u8282",
  };
  const fixedHoliday = fixedHolidayMap[`${month}-${day}`];
  if (fixedHoliday) labels.push(fixedHoliday);

  const year = date.getFullYear();
  if (isSameDay(date, getNthWeekdayOfMonth(year, 4, 0, 2))) labels.push("\u6bcd\u4eb2\u8282");
  if (isSameDay(date, getNthWeekdayOfMonth(year, 5, 0, 3))) labels.push("\u7236\u4eb2\u8282");

  const lunar = getLunarParts(date);
  const lunarHoliday = lunarHolidayMap[`${lunar.month}-${lunar.day}`];
  if (lunarHoliday) labels.push(lunarHoliday);

  const tomorrowLunar = getLunarParts(addDays(date, 1));
  if (tomorrowLunar.month === "\u6b63\u6708" && tomorrowLunar.day === "\u521d\u4e00") {
    labels.push("\u9664\u5915");
  }

  return [...new Set(labels)];
}

function getSpecialDateLabels(date) {
  const specialDates = Array.isArray(dashboardData.specialDates) ? dashboardData.specialDates : [];
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dateKey = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return specialDates
    .filter((item) => {
      if (item.date) return String(item.date).slice(0, 10) === dateKey;
      if (item.repeat === "monthly") return Number(item.day) === day;
      return Number(item.month) === month && Number(item.day) === day;
    })
    .map((item) => {
      return formatSpecialDateTitle(item, year);
    })
    .filter(Boolean);
}

function formatSpecialDateTitle(item, year) {
  const title = item.title || item.label || item.name || "";
  if (!title) return "";
  const startYear = Number(item.startYear || item.year);
  if (Number.isFinite(startYear) && startYear > 0 && year > startYear) {
    return `${title} ${year - startYear}\u5468\u5e74`;
  }
  return title;
}

function createLocalDate(year, month, day) {
  const candidate = new Date(year, month - 1, day);
  if (
    candidate.getFullYear() !== year ||
    candidate.getMonth() !== month - 1 ||
    candidate.getDate() !== day
  ) {
    return null;
  }
  return candidate;
}

function getNextSpecialDate(date) {
  const specialDates = Array.isArray(dashboardData.specialDates) ? dashboardData.specialDates : [];
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const occurrences = [];

  for (let offset = 1; offset <= 370; offset += 1) {
    const candidate = addDays(today, offset);
    const holidayLabels = getHolidayLabels(candidate);
    if (holidayLabels.length) {
      holidayLabels.forEach((title) => occurrences.push({ date: candidate, title }));
      break;
    }
  }

  specialDates.forEach((item) => {
    let candidate = null;
    if (item.date) {
      const match = String(item.date).match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) candidate = createLocalDate(Number(match[1]), Number(match[2]), Number(match[3]));
    } else if (item.repeat === "monthly") {
      const day = Number(item.day);
      for (let offset = 0; offset < 24 && !candidate; offset += 1) {
        const monthStart = new Date(today.getFullYear(), today.getMonth() + offset, 1);
        const occurrence = createLocalDate(monthStart.getFullYear(), monthStart.getMonth() + 1, day);
        if (occurrence && occurrence > today) candidate = occurrence;
      }
    } else {
      const month = Number(item.month);
      const day = Number(item.day);
      for (let offset = 0; offset < 8 && !candidate; offset += 1) {
        const occurrence = createLocalDate(today.getFullYear() + offset, month, day);
        if (occurrence && occurrence > today) candidate = occurrence;
      }
    }

    const title = candidate ? formatSpecialDateTitle(item, candidate.getFullYear()) : "";
    if (candidate && candidate > today && title) occurrences.push({ date: candidate, title });
  });

  if (!occurrences.length) return null;
  occurrences.sort((first, second) => first.date - second.date);
  const nextDate = occurrences[0].date;
  const titles = occurrences
    .filter((item) => isSameDay(item.date, nextDate))
    .map((item) => item.title);
  const daysUntil = Math.round(
    (Date.UTC(nextDate.getFullYear(), nextDate.getMonth(), nextDate.getDate()) -
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) /
      86400000,
  );
  return { date: nextDate, daysUntil, titles: [...new Set(titles)] };
}

function formatNextSpecialDate(date) {
  const next = getNextSpecialDate(date);
  if (!next) return copy.noUpcomingSpecialDate;
  const dateLabel = `${next.date.getMonth() + 1}\u6708${next.date.getDate()}\u65e5`;
  return `${next.daysUntil}\u5929\u540e\u662f${next.titles.join("\u3001")}\uff08${dateLabel}\uff09`;
}

function renderWeather() {
  const weather = dashboardData.weather || {};
  const location = weather.district || weather.location || "\u6d77\u6dc0";
  const condition = weather.condition || weather.summary || "--";
  const icon = weatherIcons[weather.icon] ? weather.icon : "cloud";
  const current = Number(weather.tempC);
  const high = Number(weather.highC);
  const low = Number(weather.lowC);
  const currentLabel = Number.isFinite(current) ? `${Math.round(current)}\u00b0C` : "--\u00b0C";
  const rangeLabel =
    Number.isFinite(high) && Number.isFinite(low) ? `${Math.round(low)}\u00b0/${Math.round(high)}\u00b0` : "--";
  const updatedLabel = formatTimeShort(weather.updatedAt);
  const card = qs(".summary-weather");
  const iconNode = qs("#weather-icon");

  if (card) card.dataset.weather = icon;
  if (iconNode) iconNode.innerHTML = weatherIcons[icon];
  setText("#weather-location", location);
  setText("#weather-temp", currentLabel);
  setText("#weather-condition", condition);
  setText("#weather-range", rangeLabel);
  setText("#weather-updated", updatedLabel ? `${updatedLabel} \u66f4\u65b0` : copy.syncWaiting);
  scheduleWeatherMetaFit();
}

function scheduleWeatherMetaFit() {
  cancelAnimationFrame(weatherMetaFitFrame);
  weatherMetaFitFrame = requestAnimationFrame(fitWeatherMeta);
}

function fitWeatherMeta() {
  const meta = qs(".weather-meta");
  const card = qs(".summary-weather");
  if (!meta || !card) return;

  const baseSize = 14;
  const minSize = 10;
  meta.style.setProperty("--weather-meta-font-size", `${baseSize}px`);

  const cardStyle = getComputedStyle(card);
  const available =
    card.clientWidth -
    Number.parseFloat(cardStyle.paddingLeft || "0") -
    Number.parseFloat(cardStyle.paddingRight || "0");
  if (!Number.isFinite(available) || available <= 0 || meta.scrollWidth <= available) return;

  const estimatedSize = Math.max(minSize, Math.floor((available / meta.scrollWidth) * baseSize * 10) / 10);
  for (let size = estimatedSize; size >= minSize; size -= 0.2) {
    meta.style.setProperty("--weather-meta-font-size", `${size.toFixed(1)}px`);
    if (meta.scrollWidth <= available) return;
  }
}

function updateClock() {
  const now = new Date();
  const date = new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
    weekday: "long",
  }).format(now);
  const time = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  setText("#today-label", date);
  setText("#clock-label", time);
  setText("#lunar-label", formatLunarDate(now));
  const labels = [...getHolidayLabels(now), ...getSpecialDateLabels(now)];
  setText("#holiday-label", labels.length ? [...new Set(labels)].join(" \u00b7 ") : copy.noHoliday);
  setText("#next-special-label", formatNextSpecialDate(now));
  updateBalletWeekTrigger();
  updateTodayPhase();
  if (qs("#cloud-view")?.classList.contains("is-active")) {
    renderBalletSessionExperiment(now);
    renderCloudStatus(now);
  }
}

qs("#cloud-probe-alert").addEventListener("click", () => {
  const card = qs("#schoolpal-card");
  card.open = true;
  card.querySelector("summary").focus({ preventScroll: true });
  card.scrollIntoView({ block: "start" });
});

qsa("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});


qsa("[data-studio-choice]").forEach(button => button.addEventListener("click", () => {
  if (button.dataset.studioChoice === danceStudio) return;
  hideBalletCourseTooltip();
  selectDanceStudio(button.dataset.studioChoice);
  renderBallet();
}));
qsa("[data-spending]").forEach(button => button.addEventListener("click", () => {
  qsa("[data-spending]").forEach(option => option.setAttribute("aria-pressed", String(option === button)));
  renderDanceSpending();
}));
qsa("[data-schedule]").forEach(button => button.addEventListener("click", () => {
  danceOverviewFull = button.dataset.schedule === "full";
  renderDanceCalendar();
}));
qs("#dance-prev").addEventListener("click", () => { danceWeek--; renderDanceCalendar(); });
qs("#dance-next").addEventListener("click", () => { danceWeek++; renderDanceCalendar(); });
if (typeof ResizeObserver !== "undefined") {
  const weekObserver = new ResizeObserver(entries => {
    for (const { target } of entries) {
      if (target.dataset.view) positionDanceWeek(target, target.dataset.view);
    }
  });
  for (const container of qsa("#dance-calendar, #school-plan-days")) weekObserver.observe(container);
}
qs("#school-plan-count").addEventListener("click", event => {
  const panel = qs("#school-rules-panel");
  panel.hidden = !panel.hidden;
  event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
});
qs("#school-plan-prev").addEventListener("click", () => { schoolPlanWeek = 0; renderSchoolPlanWeek(); });
qs("#school-plan-next").addEventListener("click", () => { schoolPlanWeek = 1; renderSchoolPlanWeek(); });
qs("#school-course-types").addEventListener("click", event => {
  const button = event.target.closest("button[data-course-type]");
  if (!button) return;
  schoolCourseType = button.dataset.courseType === schoolCourseType ? "" : button.dataset.courseType;
  timetableFocus.school.teacher = "";
  renderDanceCalendar();
});
qs("#dance-teacher").addEventListener("change", event => {
  schoolTeacher = event.target.value;
  timetableFocus.school.teacher = "";
  renderDanceCalendar();
});


qs("#home-ballet-card")?.addEventListener("click", () => setView("ballet"));
qs("#home-ballet-card")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    setView("ballet");
  }
});

qs("#ballet-plan-week-prev")?.addEventListener("click", () => {
  balletPlanWeekOffset = Math.max(BALLET_PLAN_WEEK_MIN_OFFSET, balletPlanWeekOffset - 1);
  renderBalletPlanWeek();
});

qs("#ballet-plan-week-next")?.addEventListener("click", () => {
  balletPlanWeekOffset = Math.min(BALLET_PLAN_WEEK_MAX_OFFSET, balletPlanWeekOffset + 1);
  renderBalletPlanWeek();
});

qs("#system-panel")?.addEventListener("click", () => setView("cloud"));
qs("#system-panel")?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    setView("cloud");
  }
});

qs("#life-food-pick")?.addEventListener("click", pickLifeFoods);

qs("#life-food-count-minus")?.addEventListener("click", () => changeLifeFoodCount(-1));
qs("#life-food-count-plus")?.addEventListener("click", () => changeLifeFoodCount(1));
qs("#life-food-count-input")?.addEventListener("change", clampLifeFoodCount);

qs("#life-food-select-all")?.addEventListener("click", () => {
  qsa("[data-life-food]").forEach((input) => {
    input.checked = true;
  });
  clampLifeFoodCount();
  setLifeResult(copy.lifePickFirst);
  setLifeWheelPlaceholder(copy.lifePickFirst);
});

qs("#life-food-clear")?.addEventListener("click", () => {
  qsa("[data-life-food]").forEach((input) => {
    input.checked = false;
  });
  clampLifeFoodCount();
  setLifeResult(copy.lifePickEmpty);
  setLifeWheelPlaceholder(copy.lifePickEmpty);
});

qs("#life-food-options")?.addEventListener("change", () => {
  const selected = getSelectedLifeFoods();
  clampLifeFoodCount();
  setLifeResult(selected.length ? copy.lifePickFirst : copy.lifePickEmpty);
  setLifeWheelPlaceholder(selected.length ? copy.lifePickFirst : copy.lifePickEmpty);
});

qsa("[data-ballet-period]").forEach((button) => {
  button.addEventListener("click", () => {
    const period = button.dataset.balletPeriod || "all";
    if (danceStudio === "yiruiyun") {
      schoolPeriod = period;
      renderSchoolRecords(schoolAttendance());
    } else {
      activeBalletPeriod = period;
      renderBalletTraining();
    }
  });
});

qsa("[data-ballet-sort]").forEach((button) => {
  button.addEventListener("click", () => {
    const school = danceStudio === "yiruiyun";
    const sort = school ? schoolDistributionSort : balletDistributionSort;
    sort[button.dataset.balletDistribution] = button.dataset.balletSort;
    if (school) renderSchoolRecords(schoolAttendance());
    else renderBalletTraining();
  });
});

qsa("#ballet-timetable-grid, #ballet-timetable-mobile, #school-timetable-grid, #school-timetable-mobile").forEach((timetable) => {
  const prefix = timetable.id.split("-")[0];
  const focus = timetableFocus[prefix];
  timetable.addEventListener("click", (event) => {
    const course = event.target.closest(".ballet-timetable-course");
    if (course && !course.dataset.teacher) return;
    if (!course && !focus.teacher) return;
    const teacher = course?.dataset.teacher || "";
    focus.teacher = teacher === focus.teacher ? "" : teacher;
    updateTimetableTeacher(prefix);
  });
  timetable.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && focus.teacher) {
      event.preventDefault();
      focus.teacher = "";
      updateTimetableTeacher(prefix);
    } else if (event.target.matches(".ballet-timetable-course[data-teacher]") && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) event.target.click();
    }
  });
});

const balletWeekDialog = qs("#ballet-week-dialog");

document.addEventListener("pointerdown", (event) => {
  const picker = qs("#ballet-card-picker");
  if (picker?.open && !picker.contains(event.target)) picker.open = false;
});
qs("#ballet-card-picker")?.addEventListener("keydown", (event) => {
  const picker = event.currentTarget;
  if (event.key === "Escape" && picker.open) {
    event.preventDefault();
    picker.open = false;
    picker.querySelector("summary").focus();
  } else if (picker.open && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
    event.preventDefault();
    const buttons = [...picker.querySelectorAll("button")];
    if (!buttons.length) return;
    const current = buttons.indexOf(document.activeElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : current < 0 ? (event.key === "ArrowDown" ? 0 : buttons.length - 1)
      : (current + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    buttons[next].focus();
  }
});

qs("#ballet-week-trigger")?.addEventListener("click", () => {
  if (!balletWeekDialog) return;
  if (typeof balletWeekDialog.showModal === "function") balletWeekDialog.showModal();
  else balletWeekDialog.setAttribute("open", "");
  renderBalletWeekCover();
});

qs("#ballet-week-trigger")?.addEventListener("pointerenter", scheduleBalletWeekCoverWarmup);
qs("#ballet-week-trigger")?.addEventListener("focus", scheduleBalletWeekCoverWarmup);

qs("#ballet-week-close")?.addEventListener("click", () => {
  if (!balletWeekDialog) return;
  if (typeof balletWeekDialog.close === "function") balletWeekDialog.close();
  else balletWeekDialog.removeAttribute("open");
});

balletWeekDialog?.addEventListener("click", (event) => {
  if (event.target !== balletWeekDialog) return;
  if (typeof balletWeekDialog.close === "function") balletWeekDialog.close();
  else balletWeekDialog.removeAttribute("open");
});

qs("#ballet-week-copy")?.addEventListener("click", async () => {
  const cover = await renderBalletWeekCover();
  const status = qs("#ballet-week-status");
  if (!cover) return;
  if (!("ClipboardItem" in window) || !navigator.clipboard?.write) {
    if (status) status.textContent = "当前浏览器不支持直接复制图片，请使用下载 PNG";
    return;
  }
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": cover.blob })]);
    if (status) status.textContent = "已复制图片，可以直接粘贴转发";
  } catch (error) {
    if (status) status.textContent = "复制失败，请使用下载 PNG";
  }
});

qs("#ballet-week-download")?.addEventListener("click", async () => {
  const cover = await renderBalletWeekCover();
  if (!cover) return;
  const url = URL.createObjectURL(cover.blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = cover.filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const status = qs("#ballet-week-status");
  if (status) status.textContent = `已下载 ${cover.filename}`;
});

refreshButton?.addEventListener("click", async () => {
  if (getActiveView() === "ballet") {
    await refreshDance(danceStudio);
    return;
  }
  refreshButton.disabled = true;
  refreshButton.dataset.state = "loading";
  try {
    await loadData({ force: true });
    refreshButton.dataset.state = "success";
  } finally {
    refreshButton.disabled = false;
    setTimeout(() => refreshButton.removeAttribute("data-state"), 900);
  }
});

window.addEventListener("hashchange", () => {
  if (location.hash !== `#${getActiveView()}`) setView(location.hash.replace("#", ""));
});

window.addEventListener("focus", () => updateBalletWeekTrigger());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    updateBalletWeekTrigger();
    refreshCloudStatus();
  }
});

let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    scheduleWeatherMetaFit();
    if (qs("#tokens-view")?.classList.contains("is-active")) renderTokens();
    if (qs("#ballet-view")?.classList.contains("is-active")) {
      if (danceStudio === "yiruiyun") renderSchoolRecords(danceCompleted("yiruiyun"));
      else if (danceStudio === "lijun") renderBalletTrend();
      else renderDanceSpending();
    }
  }, 120);
});

updateClock();
setInterval(updateClock, 30000);
setView(location.hash.replace("#", ""));
if (getActiveView() !== "cloud") refreshCloudStatus();
setInterval(() => { if (!document.hidden) refreshCloudStatus(); }, 60000);
setInterval(() => loadData({ force: true }), DATA_AUTO_REFRESH_INTERVAL_MS);
