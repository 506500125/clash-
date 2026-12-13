/* ============================================================================
* op3-adblock-small.js — Sub-Store 脚本操作：小去广告（customName 填 adblock-small（小去广告））
* ----------------------------------------------------------------------------
* 作用：手机分支专用。把秋风 AWAvenue 去广告规则（No.Unwelcome 版，
* 广告 + 隐私，800 多条域名）插到基础配置的自用规则之后（成为第 4
* 条），并补上对应的 rule-provider，指向 🛑广告拦截组。自用直连排在
* 前面，等于白名单，误拦的域名先走直连。
*
* 为什么手机用小规则：路由器的大去广告 anti-AD 有 10 万多条，iPhone
* 上太重，会被系统杀后台导致 Clash Mi 用一会儿就断开。秋风这份只有
* 800 多条，轻得多，日常广告和隐私追踪够用。
*
* 自守卫：本操作自己再识别一次设备，路由器分支直接跳过（路由器用
* op2 的大去广告）。不依赖 op0 的禁用是否生效。
* 幂等：规则/provider 已存在时不重复加，连跑两次结果一样。
*
* 排在 base 操作之后执行。设置方法见同目录 README-操作说明.md。
* 本脚本不含任何订阅地址/token；规则文件地址是公开的 GitHub 列表。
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

var ADBLOCK_RULE = 'RULE-SET,AWAvenue,🛑广告拦截';
var ADBLOCK_PROVIDER_NAME = 'AWAvenue';
var ADBLOCK_PROVIDER = {
  type: 'http',
  behavior: 'domain',
  url: 'https://cdn.jsdelivr.net/gh/TG-Twilight/AWAvenue-Ads-Rule@main/Filters/AWAvenue-Ads-Rule-Clash-No.Unwelcome.yaml',
  path: './rule_provider/AWAvenue.yaml',
  format: 'yaml',
  interval: 86400
};

// 把去广告规则插到最后一条自用规则之后，并补上 rule-provider。
// 返回是否改动了配置（已存在则不重复加，幂等）。
function insertAdblock(config) {
  if (!config || typeof config !== 'object') return false;
  if (!Array.isArray(config.rules)) config.rules = [];
  if (!config['rule-providers'] || typeof config['rule-providers'] !== 'object') {
    config['rule-providers'] = {};
  }
  var changed = false;
  if (config.rules.indexOf(ADBLOCK_RULE) === -1) {
    // 锚点：最后一条自用规则之后；找不到自用规则就插到最前面
    var anchor = -1;
    for (var i = 0; i < config.rules.length; i++) {
      if (typeof config.rules[i] === 'string' &&
          config.rules[i].indexOf('RULE-SET,自用') === 0) anchor = i;
    }
    config.rules.splice(anchor + 1, 0, ADBLOCK_RULE);
    changed = true;
  }
  if (!config['rule-providers'][ADBLOCK_PROVIDER_NAME]) {
    config['rule-providers'][ADBLOCK_PROVIDER_NAME] = ADBLOCK_PROVIDER;
    changed = true;
  }
  return changed;
}

// ================= Sub-Store 文件脚本入口 =================
async function runSubStore() {
  function log(msg) { try { console.log('[小去广告] ' + msg); } catch (e) {} }
  var options = (typeof $options !== 'undefined' && $options) ? $options : undefined;
  // 自守卫：路由器分支直接跳过
  if (detectDevice(options) !== 'phone') {
    log('路由器分支，跳过秋风小去广告（大去广告由 adblock-big 操作负责）');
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
  if (insertAdblock(config)) {
    $content = ProxyUtils.yaml.safeDump(config);
    log('已插入秋风 AWAvenue 去广告规则（自用规则之后）');
  } else {
    log('秋风 AWAvenue 规则已存在，不重复加');
  }
}

// ================= 运行环境分发 =================
if (typeof module !== 'undefined' && module && module.exports) {
  // Node 测试环境：只导出纯函数，不执行 Sub-Store 流程
  module.exports = {
    detectDevice: detectDevice,
    insertAdblock: insertAdblock,
    ADBLOCK_RULE: ADBLOCK_RULE,
    ADBLOCK_PROVIDER_NAME: ADBLOCK_PROVIDER_NAME,
    ADBLOCK_PROVIDER: ADBLOCK_PROVIDER
  };
} else {
  // Sub-Store 文件脚本环境：脚本以 async 方式执行，支持顶层 await
  await runSubStore();
}
