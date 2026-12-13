/* ============================================================================
* op4-phone-slim.js — Sub-Store 脚本操作：手机精简（customName 填 phone-slim（手机精简））
* ----------------------------------------------------------------------------
* 作用：手机分支专用，把基础配置瘦身，减轻 iPhone 上 Clash Mi 的负担
* （配置太重会被系统杀后台，用一会儿就自己断开）：
* - 🚀 手动选择、7 个 AI 组和 11 个媒体组（TikTok / YouTube / Netflix /
*   DisneyPlus / HBO / PrimeVideo / AppleTV+ / Emby / Spotify / Bahamut /
*   国外媒体）保留全部节点，方便手动单选任意节点；其他手动选的组
*   （select）删掉直接列着的节点名，只留组名、DIRECT、REJECT——选节点
*   改走手动选择/自动选择/国家组，功能不丢。
* - 测速组（url-test）间隔从 300 秒放宽到 1800 秒（30 分钟），
*   成员不动，省电也少唤醒。
* - 若某个组瘦身后只剩直连（没有代理路径），在 🎯 全球直连前面补一个
*   🚀 手动选择，保证每个组都能选到代理。全球直连组本身、广告拦截组
*   （REJECT 开头）不补。
*
* 自守卫：本操作自己再识别一次设备，只有手机分支才执行，路由器分支
* 直接跳过。不依赖 op0 的禁用是否生效。
*
* 排在最后执行。设置方法见同目录 README-操作说明.md。
* 本脚本不含任何订阅地址/token。
* ========================================================================== */

// ---------- 设备识别（每个操作自带一份，因为每个操作单独粘贴） ----------
function detectDevice(options) {
  var override = options && options.device;
  if (override === 'phone' || override === 'router') return override;
  var ua = '';
  try {
    ua = (options && options._req && options._req.headers &&
      options._req.headers['user-agent']) || '';
  } catch (e) { ua = ''; }
  // 先判手机：Clash Mi 的 UA 是 ClashMeta/内核版本; mihomo/内核版本
  if (/clashmeta|mihomo|clashmi/i.test(ua)) return 'phone';
  // 路由器 OpenClash 订阅条目的 UA 已设为 clash-verge/v2.4.5
  if (/clash-verge/i.test(ua)) return 'router';
  // 未知 UA / 预览无请求信息：按路由器
  return 'router';
}

// 保留全部节点的手动选组（共 19 个）：手动选择 + 7 个 AI 组 + 11 个媒体组
var KEEP_FULL_GROUPS = [
  '🚀 手动选择',
  // AI 组
  '🤖 ChatGPT',
  '🤖 Copilot',
  '🤖 Claude',
  '🤖 Gemini',
  '🤖 Grok',
  '🤖 国外AI服务',
  '🤖 国内AI服务',
  // 媒体组
  '🎶 TikTok',
  '📹 YouTube',
  '🎥 Netflix',
  '🎥 DisneyPlus',
  '🎥 HBO',
  '🎥 PrimeVideo',
  '🎥 AppleTV+',
  '🎥 Emby',
  '🎻 Spotify',
  '📺 Bahamut',
  '🌎 国外媒体'
];

// 就地瘦身配置对象，返回是否处理了配置
function slimConfig(config) {
  if (!config || typeof config !== 'object') return false;
  var nodeNames = {};
  (Array.isArray(config.proxies) ? config.proxies : []).forEach(function (p) {
    if (p && p.name) nodeNames[p.name] = true;
  });
  var keep = {};
  KEEP_FULL_GROUPS.forEach(function (n) { keep[n] = true; });
  var groups = Array.isArray(config['proxy-groups']) ? config['proxy-groups'] : [];
  groups.forEach(function (g) {
    if (!g || !Array.isArray(g.proxies)) return;
    if (g.type === 'url-test') {
      // 测速间隔放宽到 30 分钟，成员不动
      g.interval = 1800;
      return;
    }
    if (g.type !== 'select' || keep[g.name]) return;
    // 业务组：删掉直接列着的节点名，保留组名/DIRECT/REJECT
    g.proxies = g.proxies.filter(function (m) { return !nodeNames[m]; });
    // 瘦身后只剩直连（无代理路径）时补手动选择；
    // 全球直连组本身不补，广告拦截组有 REJECT 不算只剩直连
    var directOnly = g.proxies.length > 0 && g.proxies.every(function (m) {
      return m === '🎯 全球直连' || m === 'DIRECT';
    });
    if (g.name !== '🎯 全球直连' && directOnly) {
      var idx = g.proxies.indexOf('🎯 全球直连');
      if (idx === -1) g.proxies.unshift('🚀 手动选择');
      else g.proxies.splice(idx, 0, '🚀 手动选择');
    }
    // 兜底：组不能空（正常生成不会走到这里）
    if (g.proxies.length === 0) g.proxies = ['🚀 手动选择', '🎯 全球直连'];
  });
  return true;
}

// ================= Sub-Store 文件脚本入口 =================
async function runSubStore() {
  function log(msg) { try { console.log('[手机精简] ' + msg); } catch (e) {} }
  var options = (typeof $options !== 'undefined' && $options) ? $options : undefined;
  // 自守卫：只有手机分支才精简
  if (detectDevice(options) !== 'phone') {
    log('路由器分支，跳过手机精简');
    return;
  }
  if (typeof $content === 'undefined' || !$content ||
      typeof ProxyUtils === 'undefined' || !ProxyUtils.yaml) {
    log('拿不到文件内容或 YAML 工具，原样输出');
    return;
  }
  var config;
  try { config = ProxyUtils.yaml.safeLoad($content); }
  catch (e) { log('解析配置失败（' + e + '），原样输出'); return; }
  if (!config || typeof config !== 'object') { log('配置为空，原样输出'); return; }
  if (slimConfig(config)) {
    $content = ProxyUtils.yaml.safeDump(config);
    log('已精简：业务组只留组名，测速间隔放宽到 1800 秒');
  }
}

// ================= 运行环境分发 =================
if (typeof module !== 'undefined' && module && module.exports) {
  // Node 测试环境：只导出纯函数，不执行 Sub-Store 流程
  module.exports = {
    detectDevice: detectDevice,
    slimConfig: slimConfig,
    KEEP_FULL_GROUPS: KEEP_FULL_GROUPS
  };
} else {
  // Sub-Store 文件脚本环境：脚本以 async 方式执行，支持顶层 await
  await runSubStore();
}
