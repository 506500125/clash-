/* ============================================================================
* op0-control.js — Sub-Store 脚本操作：设备识别（customName 填 control（设备识别））
* ----------------------------------------------------------------------------
* 作用：5 个脚本操作里的第 1 个。判断这次拉取配置的是路由器还是手机，
* 然后禁用不属于本分支的后续操作：
* - 路由器分支：禁用 adblock-small（小去广告）和 phone-slim（手机精简），
*   后面只跑 base + adblock-big（大去广告 anti-AD，10 万多条）。
* - 手机分支：禁用 adblock-big，后面跑 base + adblock-small（小去广告
*   秋风 AWAvenue，800 多条）+ phone-slim（手机精简）。
* 本操作不改文件内容，只做识别和禁用；后面的操作各自还有自守卫，
* 即使这里的禁用没生效，也不会给手机下发大去广告。
*
* 识别规则（按顺序）：
* 1. 链接参数 override 优先：链接后加 ?$options={"device":"phone"}
*    （需 URL 编码）强制手机版，{"device":"router"} 强制路由器版，
*    手动测试时用。
* 2. 看 User-Agent：Clash Mi 默认 UA 含 ClashMeta / mihomo，先判手机；
*    OpenClash 订阅条目 UA 已设为 clash-verge/v2.4.5，判路由器。
* 3. 其余情况一律按路由器——包括 Sub-Store 即时预览（预览拿不到请求
*    信息），所以预览里看到的是路由器版（大去广告），属正常。
*
* 设置方法见同目录 README-操作说明.md。本脚本不含任何订阅地址/token。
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

// 本分支要禁用的后续操作（按 customName 匹配）
function disabledFor(branch) {
  return branch === 'phone'
    ? ['adblock-big（大去广告）']
    : ['adblock-small（小去广告）', 'phone-slim（手机精简）'];
}

// ================= Sub-Store 文件脚本入口 =================
async function runSubStore() {
  var options = (typeof $options !== 'undefined' && $options) ? $options : undefined;
  var ua = '';
  try {
    ua = (options && options._req && options._req.headers &&
      options._req.headers['user-agent']) || '';
  } catch (e) { ua = ''; }
  var branch = detectDevice(options);
  try {
    console.log('[设备识别] UA=' + (ua || '（无）') + ' 分支=' + branch +
      (options && options.device ? '（override）' : ''));
  } catch (e) {}
  // 禁用不属于本分支的后续操作。context 不可用时静默跳过——
  // 后面的操作各自有自守卫，不依赖这里一定生效。
  try {
    if (typeof context !== 'undefined' && context) {
      context.process = { type: 'disable', customNames: disabledFor(branch) };
    }
  } catch (e) {}
  // 不改 $content，原样往下传
}

// ================= 运行环境分发 =================
if (typeof module !== 'undefined' && module && module.exports) {
  // Node 测试环境：只导出纯函数，不执行 Sub-Store 流程
  module.exports = {
    detectDevice: detectDevice,
    disabledFor: disabledFor
  };
} else {
  // Sub-Store 文件脚本环境：脚本以 async 方式执行，支持顶层 await
  await runSubStore();
}
