/* ============================================================================
* substore-full-template-port.js — Sub-Store 文件脚本：完整模板移植（冻结版）
* ----------------------------------------------------------------------------
* 给谁用：Rookie 的 OpenClash / Sub-Store（组合订阅“机场组合”）
*
* 作用：把 Custom_Clash_Rookie.ini（Aethersailor Custom_Clash_Full 模板 +
* Rookie 运行配置，2026-12-01 版，冻结）整个搬进 Sub-Store，用一个文件脚
* 本直接生成完整 Mihomo 配置，不再需要 SubConverter 容器。
*
* 生成内容（与 2026-12-02 SubConverter 转换测试输出的结构一致）：
* - 头部：端口 7890/7891/7892/7893/7895、allow-lan、rule 模式、9090 控制
* 端、ipv6 关、tcp-concurrent、unified-delay、嗅探（照抄运行配置）
* - dns：单一设置（nameserver 5 条 / fallback 4 条 / nameserver-policy
* 已确认的 10 行 / fake-ip-filter 116 条黑名单 / fake-ip-range
* 198.18.0.1/16 / proxy-server-nameserver 7 条，见 template-diff-vs-original.md）
* - proxies：内联，全部来自组合订阅参数指定的订阅（节点对象原样取用，
* 只做名字去重；不写任何订阅地址/token）
* - proxy-groups：64 个，名字/类型/测速/成员顺序与.ini 逐字一致；
* select 组末尾的 `.*` 展开成全部节点名；国家 url-test 组的成员
* 是按.ini 正则匹配到的节点名
* - rules：69 条（开头 3 条是用户自用规则集：自用emby / 自用直连 /
* 自用漏网之鱼，值照抄运行配置 sub_store.yaml 原文；第 4 条是去广告
* 规则集 anti-AD（GitHub privacy-protection-tools/anti-AD，中文区命
* 中率最高，10 万多条域名），指向 🛑广告拦截组；其余 65 条顺序
* 与.ini 一致，2 条自定义后缀规则在去广告规则之后，FINAL -> 漏网之鱼
* 在最后）；11 个远程规则文件以 rule-providers 形式保留（jsdelivr
* 地址，加载时自动刷新；其中 6 个出自 .ini，第 7 个 oc-cn-domain
* 出自运行配置，DNS 的 fake-ip-filter 引用它；后 3 个自用出自用户
* 自己 GitHub 仓库，对应开头 3 条自用规则；第 11 个 anti-AD 是去广
* 告规则集，behavior domain，每天刷新一次）
* - 每个手动选的组（select）末尾都有一个 🎯 全球直连（加在最后，
* 不改默认的第一项；全球直连组本身除外；测速组 url-test 不加）
* - 动态国家组：生成后按节点名现测，16 个地区组里没节点的整组删掉，
* 不塞 COMPATIBLE；其他组里的引用一并清理；♻️ 自动选择不动；
* 没命中任何地区正则的节点由“其他地区”接住，不丢节点
*
* 冻住什么、还会动什么：
* - 冻住：本脚本里的 64 组 / 69 条规则 / 11 个规则文件地址 / DNS 设置，
* 不再跟作者模板更新。作者以后改模板，这里不会自动变。
* - 还会动：11 个远程规则文件（.mrs/.yaml）是 OpenClash 加载时现拉的，
* 作者更新规则文件会自动生效；节点来自订阅，随订阅更新。
*
*
* 1. 组合订阅“机场组合”已建好（KTM、一元、一分哦机场三个单订阅）。
* 2. 文件 → 新建文件，类型选 Mihomo/ClashMeta，订阅选“机场组合”。
* 3. 文件编辑页的「脚本操作」里粘贴本文件全部内容；脚本参数填：
* {"name": "机场组合", "type": "collection"}
* （name 按实际组合订阅名改；type 是 collection 表示组合订阅。）
* 4. 保存后打开文件链接看生成结果：只有有节点的国家组会出现，
* 规则、DNS、端口都在；以后加/换订阅，重新生成一次即可。
*
*
* - 本脚本不含任何机场订阅地址 / token / Clash 密钥；节点只从参数
* 指定的组合订阅里取。
* - 取不到节点时原样输出，不生成空配置；绝不加 COMPATIBLE 假节点。
* - 不改任何 OpenClash / 路由器设置；生成的文件只在 Sub-Store 里，
* 指给 OpenClash 之前先在 Sub-Store 预览里核对。
*
*
* - Sub-Store 文件脚本以 async 方式执行，支持顶层 await（$content /
* $files、produceArtifact、ProxyUtils.yaml.safeLoad / safeDump）。
* - 本文件在 Node 里不能直接 `node xxx.js` 运行（顶层 await 只在
* Sub-Store 的 async 脚本环境和 ES Module 里合法）；测试用
* substore-full-template-port-test.js 加载，见同目录测试文件。
* - 下面 DATA 段由生成器从 Custom_Clash_Rookie.ini（逐字解析）和
* 运行配置 config.yaml（DNS 段逐字提取）生成，勿手改；模板改了
* 要重新生成本文件。
* ========================================================================== */

// ================= 数据（生成器写入，勿手改） =================
var GROUPS = [
  {
    "name": "🚀 手动选择",
    "type": "select",
    "proxies": [
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "♻️ 自动选择",
    "type": "url-test",
    "filter": ".*",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🛑广告拦截",
    "type": "select",
    "proxies": [
      "REJECT",
      "DIRECT"
    ],
    "expandAll": false
  },
  {
    "name": "📨 Telegram",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎧 Discord",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📞 Talkatone",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📹 Zoom",
    "type": "select",
    "proxies": [
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "♻️ 自动选择",
      "🚀 手动选择",
      "🎯 全球直连"
    ],
    "expandAll": false
  },
  {
    "name": "💬 即时通讯",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🌐 社交媒体",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🚀 GitHub",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "📦 容器服务",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "💻 开发者服务",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "📚 学术资源",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 ChatGPT",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 Copilot",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 Claude",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 Gemini",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 Grok",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 国外AI服务",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🤖 国内AI服务",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎶 TikTok",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📹 YouTube",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 Netflix",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 DisneyPlus",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 HBO",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 PrimeVideo",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 AppleTV+",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇸🇬 新加坡节点",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "🎥 Emby",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🎯 全球直连",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎻 Spotify",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🎯 全球直连",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📺 Bahamut",
    "type": "select",
    "proxies": [
      "🇼🇸 台湾节点",
      "🇭🇰 香港节点",
      "🚀 手动选择",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "🌎 国外媒体",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📰 新闻资讯",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🛒 国外电商",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🪙 加密货币",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "📢 谷歌FCM",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🎯 全球直连",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🇬 谷歌服务",
    "type": "select",
    "proxies": [
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🍎 苹果服务",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "Ⓜ️ 微软服务",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "💾 OneDrive",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "💳 PayPal",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎮 游戏平台",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🎮 Steam",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "⏬ PT站点",
    "type": "select",
    "proxies": [
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🎯 全球直连"
    ],
    "expandAll": true
  },
  {
    "name": "🚀 测速工具",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🌍 国外域名",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🐟 漏网之鱼",
    "type": "select",
    "proxies": [
      "🎯 全球直连",
      "🚀 手动选择",
      "♻️ 自动选择",
      "🇭🇰 香港节点",
      "🇺🇸 美国节点",
      "🇯🇵 日本节点",
      "🇸🇬 新加坡节点",
      "🇼🇸 台湾节点",
      "🇰🇷 韩国节点",
      "🇨🇦 加拿大节点",
      "🇬🇧 英国节点",
      "🇫🇷 法国节点",
      "🇩🇪 德国节点",
      "🇳🇱 荷兰节点",
      "🇹🇷 土耳其节点",
      "🇷🇺 俄罗斯节点",
      "🌐 其他地区",
      "🏠 家宽节点",
      "🐢 低倍率节点"
    ],
    "expandAll": true
  },
  {
    "name": "🔀 非标端口",
    "type": "select",
    "proxies": [
      "🐟 漏网之鱼",
      "🎯 全球直连"
    ],
    "expandAll": false
  },
  {
    "name": "🇭🇰 香港节点",
    "type": "url-test",
    "filter": "(🇭🇰|港|\\bHK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|hk|Hong Kong|Hongkong|Hong kong|HongKong|hongkong|HONG KONG|HONGKONG|深港|HKG|九龙|Kowloon|新界|沙田|荃湾|葵涌)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇺🇸 美国节点",
    "type": "url-test",
    "filter": "(🇺🇸|美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|纽约|纽纽|亚特兰大|迈阿密|华盛顿|\\bUS(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|United States|UnitedStates|UNITED STATES|USA|America|AMERICA|JFK|EWR|IAD|ATL|ORD|MIA|NYC|LAX|SFO|SEA|DFW|SJC)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇯🇵 日本节点",
    "type": "url-test",
    "filter": "(🇯🇵|日本|川日|东京|大阪|泉日|埼玉|沪日|深日|(?<!尼|-)日|\\bJP(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Japan|JAPAN|JPN|NRT|HND|KIX|TYO|OSA|关西|Kansai|KANSAI)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇸🇬 新加坡节点",
    "type": "url-test",
    "filter": "(🇸🇬|新加坡|坡|狮城|\\bSG(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Singapore|SINGAPORE|SIN)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇼🇸 台湾节点",
    "type": "url-test",
    "filter": "(🇹🇼|🇼🇸|台|新北|彰化|\\bTW(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Taiwan|TAIWAN|TWN|TPE|ROC)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇰🇷 韩国节点",
    "type": "url-test",
    "filter": "(🇰🇷|\\bKR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Korea|KOREA|KOR|首尔|韩|韓|春川|Chuncheon|ICN)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇨🇦 加拿大节点",
    "type": "url-test",
    "filter": "(🇨🇦|加拿大|\\bCA(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Canada|CANADA|CAN|渥太华|温哥华|卡尔加里|蒙特利尔|Montreal|YVR|YYZ|YUL)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇬🇧 英国节点",
    "type": "url-test",
    "filter": "(🇬🇧|英国|Britain|United Kingdom|UNITED KINGDOM|England|伦敦|曼彻斯特|Manchester|\\bUK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|GBR|LHR|MAN)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇫🇷 法国节点",
    "type": "url-test",
    "filter": "(🇫🇷|法国|\\bFR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|France|FRANCE|FRA|巴黎|马赛|Marseille|CDG|MRS)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇩🇪 德国节点",
    "type": "url-test",
    "filter": "(🇩🇪|德国|Germany|GERMANY|\\bDE(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|DEU|柏林|法兰克福|慕尼黑|Munich|MUC)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇳🇱 荷兰节点",
    "type": "url-test",
    "filter": "(🇳🇱|荷兰|Netherlands|NETHERLANDS|\\bNL(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|NLD|阿姆斯特丹|AMS)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇹🇷 土耳其节点",
    "type": "url-test",
    "filter": "(🇹🇷|土耳其|Turkey|TURKEY|Türkiye|\\bTR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|TUR|IST|ANK)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🇷🇺 俄罗斯节点",
    "type": "url-test",
    "filter": "(🇷🇺|(?<!白)俄罗斯|(?<!白)俄|莫斯科|圣彼得堡|新西伯利亚|海参崴|符拉迪沃斯托克|哈巴罗夫斯克|伯力|\\bRU(?:[-_ ]?\\d+)?\\b|Russia)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🌐 其他地区",
    "type": "url-test",
    "filter": "(^(?!.*(港|\\bHK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|hk|Hong Kong|Hongkong|Hong kong|HongKong|hongkong|HONG KONG|HONGKONG|深港|HKG|🇭🇰|九龙|Kowloon|新界|沙田|荃湾|葵涌|美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|纽约|纽纽|亚特兰大|迈阿密|华盛顿|\\bUS(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|United States|UnitedStates|UNITED STATES|USA|America|AMERICA|JFK|EWR|IAD|ATL|ORD|MIA|NYC|LAX|SFO|SEA|DFW|SJC|🇺🇸|日本|川日|东京|大阪|泉日|埼玉|沪日|深日|(?<!尼|-)日|\\bJP(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Japan|JAPAN|JPN|NRT|HND|KIX|TYO|OSA|🇯🇵|关西|Kansai|KANSAI|新加坡|坡|狮城|\\bSG(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Singapore|SINGAPORE|SIN|🇸🇬|台|新北|彰化|\\bTW(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Taiwan|TAIWAN|TWN|TPE|ROC|🇹🇼|\\bKR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Korea|KOREA|KOR|首尔|韩|韓|春川|Chuncheon|ICN|🇰🇷|加拿大|\\bCA(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Canada|CANADA|CAN|渥太华|温哥华|卡尔加里|蒙特利尔|Montreal|YVR|YYZ|YUL|🇨🇦|英国|Britain|United Kingdom|UNITED KINGDOM|England|伦敦|曼彻斯特|Manchester|\\bUK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|GBR|LHR|MAN|🇬🇧|法国|\\bFR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|France|FRANCE|FRA|巴黎|马赛|Marseille|CDG|MRS|🇫🇷|德国|Germany|GERMANY|\\bDE(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|DEU|柏林|法兰克福|慕尼黑|Munich|MUC|🇩🇪|荷兰|Netherlands|NETHERLANDS|\\bNL(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|NLD|阿姆斯特丹|AMS|🇳🇱|土耳其|Turkey|TURKEY|Türkiye|\\bTR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|TUR|IST|ANK|🇹🇷|🇷🇺|(?<!白)俄罗斯|(?<!白)俄|莫斯科|圣彼得堡|新西伯利亚|海参崴|符拉迪沃斯托克|哈巴罗夫斯克|伯力|\\bRU(?:[-_ ]?\\d+)?\\b|Russia|家宽|家庭宽带|住宅|Residential|低倍率|低倍|(?<![\\d\\.])0?\\.\\d+(?![0-9])(?:x|倍)?|倍率[:： ]?0?\\.\\d+)).*)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🏠 家宽节点",
    "type": "url-test",
    "filter": "(家宽|家庭宽带|住宅|Residential)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🐢 低倍率节点",
    "type": "url-test",
    "filter": "(低倍率|低倍|(?<![\\d\\.])0?\\.\\d+(?![0-9])(?:x|倍)?|倍率[:： ]?0?\\.\\d+)",
    "url": "https://www.gstatic.com/generate_204",
    "interval": 300,
    "tolerance": 50
  },
  {
    "name": "🎯 全球直连",
    "type": "select",
    "proxies": [
      "DIRECT"
    ],
    "expandAll": false
  }
];

var RULES = [
  "RULE-SET,自用emby,🎥 Emby",
  "RULE-SET,自用直连,DIRECT",
  "RULE-SET,自用漏网之鱼,🚀 手动选择",
  // 去广告：anti-AD（中文区命中率最高，10 万多条域名），放自用规则之后、
  // 其余规则之前；自用直连排在前面，等于白名单，误拦的域名先走直连。
  "RULE-SET,anti-AD,🛑广告拦截",
  "DOMAIN-SUFFIX,hka-emby.aliz.work,🎥 Emby",
  "DOMAIN-SUFFIX,api.tiktokv.com,🎶 TikTok",
  "GEOSITE,private,🎯 全球直连",
  "GEOIP,private,🎯 全球直连,no-resolve",
  "RULE-SET,Custom_Direct_Domain,🎯 全球直连",
  "RULE-SET,Custom_Direct_Classical_IP,🎯 全球直连",
  "RULE-SET,Custom_Proxy_Domain,🚀 手动选择",
  "RULE-SET,Custom_Proxy_Classical_IP,🚀 手动选择",
  "GEOSITE,category-games@cn,🎯 全球直连",
  "RULE-SET,Steam_CDN_Classical,🎯 全球直连",
  "GEOSITE,category-game-platforms-download,🎯 全球直连",
  "GEOSITE,category-public-tracker,🎯 全球直连",
  "GEOSITE,zoom,📹 Zoom",
  "GEOSITE,talkatone,📞 Talkatone",
  "GEOSITE,telegram,📨 Telegram",
  "GEOSITE,discord,🎧 Discord",
  "GEOSITE,category-communication,💬 即时通讯",
  "GEOSITE,xai,🤖 Grok",
  "GEOSITE,category-social-media-!cn,🌐 社交媒体",
  "GEOSITE,openai,🤖 ChatGPT",
  "GEOSITE,onedrive,💾 OneDrive",
  "GEOSITE,bing,🤖 Copilot",
  "GEOSITE,anthropic,🤖 Claude",
  "GEOSITE,google-gemini,🤖 Gemini",
  "GEOSITE,category-ai-!cn,🤖 国外AI服务",
  "GEOSITE,category-ai-cn,🤖 国内AI服务",
  "GEOSITE,docker,📦 容器服务",
  "GEOSITE,category-container,📦 容器服务",
  "GEOSITE,github,🚀 GitHub",
  "GEOSITE,category-dev,💻 开发者服务",
  "GEOSITE,category-scholar-!cn,📚 学术资源",
  "GEOSITE,category-speedtest,🚀 测速工具",
  "GEOSITE,steam,🎮 Steam",
  "GEOSITE,youtube,📹 YouTube",
  "GEOSITE,apple-tvplus,🎥 AppleTV+",
  "GEOSITE,apple,🍎 苹果服务",
  "GEOSITE,microsoft,Ⓜ️ 微软服务",
  "GEOSITE,googlefcm,📢 谷歌FCM",
  "GEOSITE,google,🇬 谷歌服务",
  "GEOSITE,tiktok,🎶 TikTok",
  "GEOSITE,netflix,🎥 Netflix",
  "GEOSITE,disney,🎥 DisneyPlus",
  "GEOSITE,hbo,🎥 HBO",
  "GEOSITE,primevideo,🎥 PrimeVideo",
  "GEOSITE,category-emby,🎥 Emby",
  "GEOSITE,spotify,🎻 Spotify",
  "GEOSITE,bahamut,📺 Bahamut",
  "GEOSITE,category-games,🎮 游戏平台",
  "GEOSITE,category-media,📰 新闻资讯",
  "GEOSITE,category-entertainment,🌎 国外媒体",
  "GEOSITE,category-pt,⏬ PT站点",
  "GEOSITE,paypal,💳 PayPal",
  "GEOSITE,category-ecommerce,🛒 国外电商",
  "GEOSITE,category-cryptocurrency,🪙 加密货币",
  "GEOSITE,gfw,🚀 手动选择",
  "GEOIP,telegram,📨 Telegram,no-resolve",
  "GEOIP,twitter,🌐 社交媒体,no-resolve",
  "GEOIP,facebook,🌐 社交媒体,no-resolve",
  "GEOIP,google,🇬 谷歌服务,no-resolve",
  "GEOIP,netflix,🎥 Netflix,no-resolve",
  "GEOSITE,geolocation-!cn,🌍 国外域名",
  "GEOSITE,cn,🎯 全球直连",
  "GEOIP,cn,🎯 全球直连,no-resolve",
  "RULE-SET,Custom_Port_Direct,🔀 非标端口",
  "MATCH,🐟 漏网之鱼"
];

var RULE_PROVIDERS = {
  "Custom_Direct_Domain": {
    "type": "http",
    "behavior": "domain",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Custom_Direct_Domain.mrs",
    "path": "./rule_provider/Custom_Direct_Domain.mrs",
    "format": "mrs",
    "interval": 1800
  },
  "Custom_Direct_Classical_IP": {
    "type": "http",
    "behavior": "classical",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Custom_Direct_Classical_IP.yaml",
    "path": "./rule_provider/Custom_Direct_Classical_IP.yaml",
    "format": "yaml",
    "interval": 28800
  },
  "Custom_Proxy_Domain": {
    "type": "http",
    "behavior": "domain",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Custom_Proxy_Domain.mrs",
    "path": "./rule_provider/Custom_Proxy_Domain.mrs",
    "format": "mrs",
    "interval": 28800
  },
  "Custom_Proxy_Classical_IP": {
    "type": "http",
    "behavior": "classical",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Custom_Proxy_Classical_IP.yaml",
    "path": "./rule_provider/Custom_Proxy_Classical_IP.yaml",
    "format": "yaml",
    "interval": 28800
  },
  "Steam_CDN_Classical": {
    "type": "http",
    "behavior": "classical",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Steam_CDN_Classical.yaml",
    "path": "./rule_provider/Steam_CDN_Classical.yaml",
    "format": "yaml",
    "interval": 28800
  },
  "Custom_Port_Direct": {
    "type": "http",
    "behavior": "classical",
    "url": "https://cdn.jsdelivr.net/gh/Aethersailor/Custom_OpenClash_Rules@main/rule/Custom_Port_Direct.yaml",
    "path": "./rule_provider/Custom_Port_Direct.yaml",
    "format": "yaml",
    "interval": 28800
  },
  // 第 7 个 provider：不在 .ini 里，是运行配置里 OpenClash 自带的
  // oc-cn-domain（MetaCubeX cn.mrs），值照抄运行配置原文；DNS 的
  // fake-ip-filter 最后一项引用了它（rule-set:oc-cn-domain），没有
  // 这个定义 Mihomo 加载时会报 rule set not found。
  "oc-cn-domain": {
    "type": "http",
    "behavior": "domain",
    "url": "https://fastly.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@meta/geo/geosite/cn.mrs",
    "path": "./rule_provider/oc-cn-domain.mrs",
    "format": "mrs",
    "interval": 43200
  },
  // 自用 3 个 provider：用户自己 GitHub 仓库（506500125/clash-）里的规则，
  // 值照抄运行配置 sub_store.yaml 原文；对应 RULES 开头 3 条自用规则。
  "自用emby": {
    "type": "http",
    "behavior": "classical",
    "url": "https://cdn.jsdelivr.net/gh/506500125/clash-@main/%E8%A7%84%E5%88%99/emby/emby.yaml",
    "path": "./rule_provider/自用emby.yaml",
    "format": "yaml",
    "interval": 86400
  },
  "自用直连": {
    "type": "http",
    "behavior": "classical",
    "url": "https://fastly.jsdelivr.net/gh/506500125/clash-@main/%E8%A7%84%E5%88%99/%E7%9B%B4%E8%BF%9E/%E7%9B%B4%E8%BF%9E.yaml",
    "path": "./rule_provider/自用直连.yaml",
    "format": "yaml",
    "interval": 86400
  },
  "自用漏网之鱼": {
    "type": "http",
    "behavior": "classical",
    "url": "https://fastly.jsdelivr.net/gh/506500125/clash-@main/%E8%A7%84%E5%88%99/%E4%BB%A3%E7%90%86%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC/%E4%BB%A3%E7%90%86.yaml",
    "path": "./rule_provider/自用漏网之鱼.yaml",
    "format": "yaml",
    "interval": 86400
  },
  // 去广告规则集 anti-AD：GitHub privacy-protection-tools/anti-AD，
  // 中文区命中率最高的广告过滤列表（10 万多条域名），Clash YAML 格式；
  // behavior domain（纯域名列表）；对应 RULES 第 4 条，指向 🛑广告拦截组。
  "anti-AD": {
    "type": "http",
    "behavior": "domain",
    "url": "https://cdn.jsdelivr.net/gh/privacy-protection-tools/anti-AD@master/anti-ad-clash.yaml",
    "path": "./rule_provider/anti-AD.yaml",
    "format": "yaml",
    "interval": 86400
  }
};

var DNS = {
  "enable": true,
  "ipv6": false,
  "enhanced-mode": "fake-ip",
  "fake-ip-range": "198.18.0.1/16",
  "listen": "0.0.0.0:7874",
  "respect-rules": true,
  "default-nameserver": [
    "223.5.5.5"
  ],
  "nameserver": [
    "223.5.5.5:53#disable-ipv6=true",
    "dns.alidns.com/dns-query#disable-ipv6=true",
    "61.153.81.74#disable-ipv6=true",
    "61.153.81.75#disable-ipv6=true",
    "8.8.8.8#disable-ipv6=true"
  ],
  "fallback": [
    "114.114.114.114:53#disable-ipv6=true",
    "8.8.8.8:853#disable-ipv6=true",
    "https://dns.google/dns-query#disable-ipv6=true",
    "https://1.1.1.1/dns-query#disable-ipv6=true"
  ],
  "fallback-filter": {
    "geoip": true,
    "geoip-code": "CN",
    "ipcidr": [
      "0.0.0.0/8",
      "10.0.0.0/8",
      "100.64.0.0/10",
      "127.0.0.0/8",
      "169.254.0.0/16",
      "172.16.0.0/12",
      "192.0.0.0/24",
      "192.0.2.0/24",
      "192.88.99.0/24",
      "192.168.0.0/16",
      "198.18.0.0/15",
      "198.51.100.0/24",
      "203.0.113.0/24",
      "224.0.0.0/4",
      "240.0.0.0/4",
      "255.255.255.255/32"
    ],
    "domain": [
      "+.google.com",
      "+.facebook.com",
      "+.youtube.com",
      "+.githubusercontent.com",
      "+.googlevideo.com",
      "+.msftconnecttest.com",
      "+.msftncsi.com",
      "free.28.al"
    ]
  },
  "nameserver-policy": {
    "www.baidu.com": "223.5.5.5",
    "+.internal.crop.com": "10.0.0.1",
    "www.google.com": "8.8.8.8",
    "cinema.makima.online": "202.96.104.28",
    "theater.makima.online": "202.96.104.28",
    "anime.makima.online": "202.96.104.28",
    "celluloid.makima.online": "202.96.104.28",
    "restrict.makima.online": "61.153.81.74",
    "hkb-emby2.aliz.work": "202.96.104.28",
    "gamer520.com": "202.96.104.28"
  },
  "fake-ip-filter-mode": "blacklist",
  "fake-ip-filter": [
    "+.services.googleapis.cn",
    "*.lan",
    "*.localdomain",
    "*.example",
    "*.invalid",
    "*.localhost",
    "*.test",
    "*.local",
    "*.home.arpa",
    "*.rookiepho.asia",
    "time.*.com",
    "time.*.gov",
    "time.*.edu.cn",
    "time.*.apple.com",
    "time-ios.apple.com",
    "time1.*.com",
    "time2.*.com",
    "time3.*.com",
    "time4.*.com",
    "time5.*.com",
    "time6.*.com",
    "time7.*.com",
    "ntp.*.com",
    "ntp1.*.com",
    "ntp2.*.com",
    "ntp3.*.com",
    "ntp4.*.com",
    "ntp5.*.com",
    "ntp6.*.com",
    "ntp7.*.com",
    "*.time.edu.cn",
    "*.ntp.org.cn",
    "+.pool.ntp.org",
    "time1.cloud.tencent.com",
    "music.163.com",
    "*.music.163.com",
    "*.126.net",
    "musicapi.taihe.com",
    "music.taihe.com",
    "songsearch.kugou.com",
    "trackercdn.kugou.com",
    "*.kuwo.cn",
    "api-jooxtt.sanook.com",
    "api.joox.com",
    "joox.com",
    "y.qq.com",
    "*.y.qq.com",
    "streamoc.music.tc.qq.com",
    "mobileoc.music.tc.qq.com",
    "isure.stream.qqmusic.qq.com",
    "dl.stream.qqmusic.qq.com",
    "aqqmusic.tc.qq.com",
    "amobile.music.tc.qq.com",
    "*.xiami.com",
    "*.music.migu.cn",
    "music.migu.cn",
    "+.msftconnecttest.com",
    "+.msftncsi.com",
    "localhost.ptlogin2.qq.com",
    "localhost.sec.qq.com",
    "+.qq.com",
    "+.tencent.com",
    "+.srv.nintendo.net",
    "*.n.n.srv.nintendo.net",
    "+.cdn.nintendo.net",
    "+.stun.playstation.net",
    "xbox.*.*.microsoft.com",
    "*.*.xboxlive.com",
    "xbox.*.microsoft.com",
    "xnotify.xboxlive.com",
    "+.battlenet.com.cn",
    "+.wotgame.cn",
    "+.wggames.cn",
    "+.wowsgame.cn",
    "+.wargaming.net",
    "proxy.golang.org",
    "stun.*.*",
    "stun.*.*.*",
    "+.stun.*.*",
    "+.stun.*.*.*",
    "+.stun.*.*.*.*",
    "+.stun.*.*.*.*.*",
    "heartbeat.belkin.com",
    "*.linksys.com",
    "*.linksyssmartwifi.com",
    "*.router.asus.com",
    "mesu.apple.com",
    "swscan.apple.com",
    "swquery.apple.com",
    "swdownload.apple.com",
    "swcdn.apple.com",
    "swdist.apple.com",
    "lens.l.google.com",
    "stun.l.google.com",
    "na.b.g-tun.com",
    "+.nflxvideo.net",
    "*.square-enix.com",
    "*.finalfantasyxiv.com",
    "*.ffxiv.com",
    "*.ff14.sdo.com",
    "ff.dorado.sdo.com",
    "*.mcdn.bilivideo.cn",
    "+.media.dssott.com",
    "shark007.net",
    "Mijia Cloud",
    "+.cmbchina.com",
    "+.cmbimg.com",
    "local.adguard.org",
    "+.sandai.net",
    "+.n0808.com",
    "+.uu.163.com",
    "ps.res.netease.com",
    "cinema.makima.online",
    "free.28.al",
    "+.790419.xyz",
    "rule-set:oc-cn-domain"
  ],
  "use-hosts": true,
  "proxy-server-nameserver": [
    "223.5.5.5:53#disable-ipv6=true",
    "61.153.81.74#disable-ipv6=true",
    "61.153.81.75#disable-ipv6=true",
    "8.8.8.8#disable-ipv6=true",
    "114.114.114.114:53#disable-ipv6=true",
    "8.8.8.8:853#disable-ipv6=true",
    "https://1.1.1.1/dns-query#disable-ipv6=true"
  ]
};

var HEADERS = {
  "port": 7890,
  "socks-port": 7891,
  "redir-port": 7892,
  "tproxy-port": 7895,
  "mixed-port": 7893,
  "allow-lan": true,
  "mode": "rule",
  "log-level": "info",
  "external-controller": "0.0.0.0:9090",
  "bind-address": "*",
  "ipv6": false,
  "interface-name": "pppoe-wan",
  "tcp-concurrent": true,
  "unified-delay": true,
  "keep-alive-interval": 15,
  "keep-alive-idle": 600,
  "geodata-mode": true,
  "geodata-loader": "standard",
  "profile": {
    "store-selected": true,
    "store-fake-ip": true
  }
};

var SNIFFER = {
  "enable": true,
  "override-destination": false,
  "sniff": {
    "QUIC": {
      "ports": [
        443
      ]
    },
    "TLS": {
      "ports": [
        443,
        8443
      ]
    },
    "HTTP": {
      "ports": [
        80,
        "8080-8880"
      ],
      "override-destination": false
    }
  },
  "force-domain": [
    "+.netflix.com",
    "+.nflxvideo.net",
    "+.amazonaws.com",
    "+.media.dssott.com"
  ],
  "skip-domain": [
    "Mijia Cloud",
    "dlg.io.mi.com",
    "+.oray.com",
    "+.sunlogin.net",
    "+.push.apple.com"
  ],
  "parse-pure-ip": true
};

var COUNTRY_GROUPS = [
  {
    "name": "🇭🇰 香港节点",
    "pattern": "(🇭🇰|港|\\bHK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|hk|Hong Kong|Hongkong|Hong kong|HongKong|hongkong|HONG KONG|HONGKONG|深港|HKG|九龙|Kowloon|新界|沙田|荃湾|葵涌)"
  },
  {
    "name": "🇺🇸 美国节点",
    "pattern": "(🇺🇸|美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|纽约|纽纽|亚特兰大|迈阿密|华盛顿|\\bUS(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|United States|UnitedStates|UNITED STATES|USA|America|AMERICA|JFK|EWR|IAD|ATL|ORD|MIA|NYC|LAX|SFO|SEA|DFW|SJC)"
  },
  {
    "name": "🇯🇵 日本节点",
    "pattern": "(🇯🇵|日本|川日|东京|大阪|泉日|埼玉|沪日|深日|(?<!尼|-)日|\\bJP(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Japan|JAPAN|JPN|NRT|HND|KIX|TYO|OSA|关西|Kansai|KANSAI)"
  },
  {
    "name": "🇸🇬 新加坡节点",
    "pattern": "(🇸🇬|新加坡|坡|狮城|\\bSG(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Singapore|SINGAPORE|SIN)"
  },
  {
    "name": "🇼🇸 台湾节点",
    "pattern": "(🇹🇼|🇼🇸|台|新北|彰化|\\bTW(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Taiwan|TAIWAN|TWN|TPE|ROC)"
  },
  {
    "name": "🇰🇷 韩国节点",
    "pattern": "(🇰🇷|\\bKR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Korea|KOREA|KOR|首尔|韩|韓|春川|Chuncheon|ICN)"
  },
  {
    "name": "🇨🇦 加拿大节点",
    "pattern": "(🇨🇦|加拿大|\\bCA(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Canada|CANADA|CAN|渥太华|温哥华|卡尔加里|蒙特利尔|Montreal|YVR|YYZ|YUL)"
  },
  {
    "name": "🇬🇧 英国节点",
    "pattern": "(🇬🇧|英国|Britain|United Kingdom|UNITED KINGDOM|England|伦敦|曼彻斯特|Manchester|\\bUK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|GBR|LHR|MAN)"
  },
  {
    "name": "🇫🇷 法国节点",
    "pattern": "(🇫🇷|法国|\\bFR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|France|FRANCE|FRA|巴黎|马赛|Marseille|CDG|MRS)"
  },
  {
    "name": "🇩🇪 德国节点",
    "pattern": "(🇩🇪|德国|Germany|GERMANY|\\bDE(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|DEU|柏林|法兰克福|慕尼黑|Munich|MUC)"
  },
  {
    "name": "🇳🇱 荷兰节点",
    "pattern": "(🇳🇱|荷兰|Netherlands|NETHERLANDS|\\bNL(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|NLD|阿姆斯特丹|AMS)"
  },
  {
    "name": "🇹🇷 土耳其节点",
    "pattern": "(🇹🇷|土耳其|Turkey|TURKEY|Türkiye|\\bTR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|TUR|IST|ANK)"
  },
  {
    "name": "🇷🇺 俄罗斯节点",
    "pattern": "(🇷🇺|(?<!白)俄罗斯|(?<!白)俄|莫斯科|圣彼得堡|新西伯利亚|海参崴|符拉迪沃斯托克|哈巴罗夫斯克|伯力|\\bRU(?:[-_ ]?\\d+)?\\b|Russia)"
  },
  {
    "name": "🌐 其他地区",
    "pattern": "(^(?!.*(港|\\bHK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|hk|Hong Kong|Hongkong|Hong kong|HongKong|hongkong|HONG KONG|HONGKONG|深港|HKG|🇭🇰|九龙|Kowloon|新界|沙田|荃湾|葵涌|美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|纽约|纽纽|亚特兰大|迈阿密|华盛顿|\\bUS(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|United States|UnitedStates|UNITED STATES|USA|America|AMERICA|JFK|EWR|IAD|ATL|ORD|MIA|NYC|LAX|SFO|SEA|DFW|SJC|🇺🇸|日本|川日|东京|大阪|泉日|埼玉|沪日|深日|(?<!尼|-)日|\\bJP(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Japan|JAPAN|JPN|NRT|HND|KIX|TYO|OSA|🇯🇵|关西|Kansai|KANSAI|新加坡|坡|狮城|\\bSG(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Singapore|SINGAPORE|SIN|🇸🇬|台|新北|彰化|\\bTW(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Taiwan|TAIWAN|TWN|TPE|ROC|🇹🇼|\\bKR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Korea|KOREA|KOR|首尔|韩|韓|春川|Chuncheon|ICN|🇰🇷|加拿大|\\bCA(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|Canada|CANADA|CAN|渥太华|温哥华|卡尔加里|蒙特利尔|Montreal|YVR|YYZ|YUL|🇨🇦|英国|Britain|United Kingdom|UNITED KINGDOM|England|伦敦|曼彻斯特|Manchester|\\bUK(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|GBR|LHR|MAN|🇬🇧|法国|\\bFR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|France|FRANCE|FRA|巴黎|马赛|Marseille|CDG|MRS|🇫🇷|德国|Germany|GERMANY|\\bDE(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|DEU|柏林|法兰克福|慕尼黑|Munich|MUC|🇩🇪|荷兰|Netherlands|NETHERLANDS|\\bNL(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|NLD|阿姆斯特丹|AMS|🇳🇱|土耳其|Turkey|TURKEY|Türkiye|\\bTR(?:[-_ ]?\\d+(?:[-_ ]?[A-Za-z]{2,})?)?\\b|TUR|IST|ANK|🇹🇷|🇷🇺|(?<!白)俄罗斯|(?<!白)俄|莫斯科|圣彼得堡|新西伯利亚|海参崴|符拉迪沃斯托克|哈巴罗夫斯克|伯力|\\bRU(?:[-_ ]?\\d+)?\\b|Russia|家宽|家庭宽带|住宅|Residential|低倍率|低倍|(?<![\\d\\.])0?\\.\\d+(?![0-9])(?:x|倍)?|倍率[:： ]?0?\\.\\d+)).*)"
  },
  {
    "name": "🏠 家宽节点",
    "pattern": "(家宽|家庭宽带|住宅|Residential)"
  },
  {
    "name": "🐢 低倍率节点",
    "pattern": "(低倍率|低倍|(?<![\\d\\.])0?\\.\\d+(?![0-9])(?:x|倍)?|倍率[:： ]?0?\\.\\d+)"
  }
];

// ================= 核心逻辑：纯函数，可在 Node 里直接测试 =================
var FALLBACK_GROUP = '🎯 全球直连';
var AUTO_GROUP = '♻️ 自动选择';

// 节点对象归一化：名字取 name（没有则取 tag），去掉 tag 字段；按名字去重。
// 机场订阅里 KTM 和一元是同一地址，组合订阅去重后一般已无重名；这里再
// 保险去重一次（重名节点 Clash 无法加载，留第一个）。
function normalizeProxies(proxies) {
var out = [];
var seen = {};
var droppedDup = [];
(proxies || []).forEach(function (p) {
if (!p || typeof p!== 'object') return;
var name = p.name || p.tag;
if (typeof name!== 'string' ||!name.trim().length) return;
if (seen[name]) { droppedDup.push(name); return;}
seen[name] = true;
var c = {};
Object.keys(p).forEach(function (k) { if (k!== 'tag') c[k] = p[k];});
c.name = name;
out.push(c);
});
return { proxies: out, droppedDup: droppedDup};
}

function compileCountryGroups() {
return COUNTRY_GROUPS.map(function (g) {
return { name: g.name, re: new RegExp(g.pattern)};
});
}

// buildConfig(proxies) -> { config, report}
// proxies: 组合订阅的节点对象数组（produceArtifact 返回的 ClashMeta 节点）。
// 生成完整配置并做动态国家组裁剪。保证：不丢真实节点；不加 COMPATIBLE。
function buildConfig(proxies) {
var report = {
nodeCount: 0,
droppedDup: [],
kept: [], // [{ name, nodes: [...]}]
removed: [], // [name]
removedRefs: {}, // { 组名: [被删掉的成员]}
unmatchedNodes: [],
warnings: []
};

var norm = normalizeProxies(proxies);
var nodes = norm.proxies;
report.nodeCount = nodes.length;
report.droppedDup = norm.droppedDup;
if (norm.droppedDup.length) {
report.warnings.push('重名节点 ' + norm.droppedDup.length + ' 个已去重（留第一个）：' + norm.droppedDup.join('、'));
}
var nodeNames = nodes.map(function (p) { return p.name;});

var compiled = compileCountryGroups();
var countryByName = {};
compiled.forEach(function (cg) { countryByName[cg.name] = cg;});

// ---- 1. 按.ini 建组（裁剪前，64 个） ----
var groups = [];
GROUPS.forEach(function (g) {
var o = { name: g.name, type: g.type};
if (g.type === 'select') {
o.proxies = (g.proxies || []).slice();
if (g.expandAll) {
nodeNames.forEach(function (n) { if (o.proxies.indexOf(n) === -1) o.proxies.push(n);});
}
// 每个手动选的组都加一个全球直连（加在最后，不改默认的第一项；
// 全球直连组本身除外；测速组（url-test）不加，按速度自动挑，手动选不了）
if (o.name !== '🎯 全球直连' && o.proxies.indexOf('🎯 全球直连') === -1) {
o.proxies.push('🎯 全球直连');
}
} else if (g.type === 'url-test') {
if (g.name === AUTO_GROUP) {
o.proxies = nodeNames.slice();
} else {
var cg = countryByName[g.name];
o.proxies = cg? nodeNames.filter(function (n) { return cg.re.test(n);}): [];
}
o.url = g.url;
o.interval = g.interval;
o.tolerance = g.tolerance;
}
groups.push(o);
});

// ---- 2. 动态国家组裁剪 ----
var removed = {};
var keptNodes = {};
compiled.forEach(function (cg) {
var matched = nodeNames.filter(function (n) { return cg.re.test(n);});
if (matched.length === 0) {
removed[cg.name] = true;
report.removed.push(cg.name);
} else {
keptNodes[cg.name] = matched;
report.kept.push({ name: cg.name, nodes: matched});
}
});
// 没命中任何地区组（含其他地区）的节点：按模板，其他地区的正则就是
// “不属于任何国家/家宽/低倍率”，所以这类节点本应被其他地区接住；
// 这里只记下来备查，脚本不丢任何节点（它们仍在手动选择/自动选择里）。
nodeNames.forEach(function (n) {
var hit = compiled.some(function (cg) { return cg.re.test(n);});
if (!hit) report.unmatchedNodes.push(n);
});
if (report.unmatchedNodes.length) {
report.warnings.push('有 ' + report.unmatchedNodes.length +
' 个节点没命中任何地区组（应由“其他地区”接住）：' + report.unmatchedNodes.join('、'));
}

// 删组：整组删掉，不留空组，不塞 COMPATIBLE 假节点
var allGroupNames = {};
groups.forEach(function (g) { if (g && g.name) allGroupNames[g.name] = true;});
groups = groups.filter(function (g) { return!removed[g.name];});

// 清理引用：其他组的成员列表里删掉被删的组
groups.forEach(function (g) {
if (!Array.isArray(g.proxies)) return;
var before = g.proxies.slice();
g.proxies = g.proxies.filter(function (m) { return!removed[m];});
var dropped = before.filter(function (m) { return g.proxies.indexOf(m) === -1;});
if (dropped.length) report.removedRefs[g.name] = dropped;
if (g.type === 'select' && g.proxies.length === 0 && allGroupNames[FALLBACK_GROUP]) {
g.proxies = [FALLBACK_GROUP];
report.warnings.push('组「' + g.name + '」清理后成员为空，已补入「' + FALLBACK_GROUP + '」');
}
});

// 规则目标组检查：规则只指业务组，不指国家组；若目标组被删就警告
RULES.forEach(function (r) {
var parts = r.split(',');
var target = parts[parts.length - 1];
if (target === 'no-resolve') target = parts[parts.length - 2];
if (target && removed[target]) {
report.warnings.push('规则「' + r + '」的目标组「' + target + '」已被删除，需人工检查');
}
});

// ---- 3. 组装完整配置 ----
var config = {};
Object.keys(HEADERS).forEach(function (k) { config[k] = HEADERS[k];});
config.sniffer = SNIFFER;
config.dns = DNS;
config.proxies = nodes;
config['proxy-groups'] = groups;
config.rules = RULES.slice();
config['rule-providers'] = RULE_PROVIDERS;

return { config: config, report: report};
}

// ================= Sub-Store 文件脚本入口 =================
async function runSubStore() {
function log(msg) { try { console.log('[完整模板] ' + msg);} catch (e) {}}

var subName = '';
var subType = 'collection';
if (typeof $arguments!== 'undefined' && $arguments) {
subName = $arguments.name || $arguments.collection || '';
subType = $arguments.type || 'collection';
}

// 节点：优先从组合订阅/单订阅取（脚本参数 $arguments.name /.type）
var proxies = [];
if (subName && typeof produceArtifact === 'function') {
try {
var type = /^(1|col|collection)$/i.test(String(subType))? 'collection': 'subscription';
proxies = await produceArtifact({
type: type,
name: subName,
platform: 'ClashMeta',
produceType: 'internal'
});
proxies = proxies || [];
} catch (e) {
log('取订阅节点失败（' + e + '），改用文件自带节点');
proxies = [];
}
}
// 兜底：文件自带 proxies 列表
if (!proxies.length && typeof $content!== 'undefined' && $content) {
try {
var parsed = ProxyUtils.yaml.safeLoad($content);
if (parsed && Array.isArray(parsed.proxies)) proxies = parsed.proxies;
} catch (e) {
log('解析文件内容失败（' + e + '）');
}
}
// 再取不到：为安全起见不生成，原样输出
if (!proxies.length) {
log('取不到任何节点，为安全起见原样输出，不生成配置');
return;
}

var result = buildConfig(proxies);
var r = result.report;
log('节点 ' + r.nodeCount + ' 个；保留地区组 ' + r.kept.length + ' 个（' +
r.kept.map(function (k) { return k.name;}).join('、') + '）；删除空组 ' +
r.removed.length + ' 个（' + r.removed.join('、') + '）；规则 ' +
RULES.length + ' 条；策略组 ' + result.config['proxy-groups'].length + ' 个');
r.warnings.forEach(function (w) { log('注意：' + w);});
$content = ProxyUtils.yaml.safeDump(result.config);
}

// ================= 运行环境分发 =================
if (typeof module!== 'undefined' && module && module.exports) {
// Node 测试环境：只导出纯函数，不执行 Sub-Store 流程
module.exports = {
buildConfig: buildConfig,
normalizeProxies: normalizeProxies,
GROUPS: GROUPS,
RULES: RULES,
RULE_PROVIDERS: RULE_PROVIDERS,
DNS: DNS,
HEADERS: HEADERS,
SNIFFER: SNIFFER,
COUNTRY_GROUPS: COUNTRY_GROUPS,
FALLBACK_GROUP: FALLBACK_GROUP,
AUTO_GROUP: AUTO_GROUP
};
} else {
// Sub-Store 文件脚本环境：脚本以 async 方式执行，支持顶层 await
await runSubStore();
}
