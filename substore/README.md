# Sub-Store 五个脚本操作：自动识别设备（路由器大去广告 / 手机小去广告）

一个文件、一个链接，路由器和手机共用。谁来拉，Sub-Store 就自动给谁合适的版本：

| | 路由器（OpenClash） | 手机（Clash Mi） |
|---|---|---|
| 去广告 | 大规则 anti-AD，10 万多条 | 小规则秋风 AWAvenue，800 多条 |
| 配置胖瘦 | 完整版，业务组里直接列全部节点 | 精简版，业务组只留组名 |
| 测速间隔 | 300 秒 | 1800 秒（30 分钟） |
| 保留全部节点的组 | 全部组 | 🚀 手动选择 + 7 个 AI 组 + 11 个媒体组（TikTok / YouTube / Netflix / DisneyPlus / HBO / PrimeVideo / AppleTV+ / Emby / Spotify / Bahamut / 国外媒体），共 19 个 |

识别靠拉取时的 User-Agent：手机 Clash Mi 的 UA 含 ClashMeta / mihomo，判手机；路由器 OpenClash 订阅条目的 UA 已设为 `clash-verge/v2.4.5`，判路由器。认不出来的一律按路由器——所以 Sub-Store 里点预览，看到的永远是路由器版（大去广告），这是正常的，不代表手机版没生效。

脚本放在 GitHub 仓库 `506500125/clash-` 的 `substore/` 文件夹里，Sub-Store 里每个操作填远程链接即可，不用粘贴脚本内容。以后改脚本推到 GitHub 就自动生效（CDN 有缓存，推完可能要等一会儿；急用可临时换 raw 链接，见文末）。

## 设置步骤

1. Sub-Store 里新建一个文件（或用现有的文件改），类型选 Mihomo/ClashMeta，订阅选「机场组合」，本地内容留空即可，节点会从组合订阅取。
2. 在文件编辑页按下面顺序加 **5 个脚本操作**，每个操作选「远程链接」填对应地址，customName（自定义名称）必须一字不差填对：

   | 顺序 | customName | 远程链接 | 脚本参数 |
   |---|---|---|---|
   | 1 | `control（设备识别）` | `https://cdn.jsdelivr.net/gh/506500125/clash-@main/substore/op0-control.js` | 不填 |
   | 2 | `base（基础配置）` | `https://cdn.jsdelivr.net/gh/506500125/clash-@main/substore/op1-base.js` | `{"name": "机场组合", "type": "collection"}` |
   | 3 | `adblock-big（大去广告）` | `https://cdn.jsdelivr.net/gh/506500125/clash-@main/substore/op2-adblock-big.js` | 不填 |
   | 4 | `adblock-small（小去广告）` | `https://cdn.jsdelivr.net/gh/506500125/clash-@main/substore/op3-adblock-small.js` | 不填 |
   | 5 | `phone-slim（手机精简）` | `https://cdn.jsdelivr.net/gh/506500125/clash-@main/substore/op4-phone-slim.js` | 不填 |

   顺序不能乱：先识别设备，再生成基础配置，最后按分支加去广告和精简。customName 填错的话，第 1 个操作禁用不了后面的操作（不过每个操作自己还会再识别一次设备兜底，手机不会拿到大去广告，但还是填对最稳）。
3. 保存。复制这个文件的完整链接备用。

## 路由器怎么接

OpenClash 的订阅条目地址指向上面这个文件链接，User-Agent 保持 `clash-verge/v2.4.5` 不要改——设备识别就靠它认出是路由器。自动更新时间保持每日 01:00 即可（在 Sub-Store 每晚 23:55 同步之后）。

## 手机怎么接

Clash Mi 里导入**同一个文件链接**。拉取时 UA 带 ClashMeta / mihomo，会自动拿到手机版（小去广告 + 精简）。链接是局域网地址，配置更新只能在家连 Wi-Fi 时做。

## 怎么验证

- **预览**：Sub-Store 里预览这个文件，看到 69 条规则、第 4 条是 anti-AD，就是路由器版正常。预览拿不到请求信息，永远显示路由器版。
- **手机真拉**：手机在家 Wi-Fi 下在 Clash Mi 里更新一次配置，看面板能打开、策略组都在；再到 Sub-Store 后端日志里搜 `[设备识别]`，应看到 `分支=phone`。路由器拉取时日志里应是 `分支=router`。
- **浏览器手动测手机版**：把文件链接复制到浏览器，在后面加上下面这串（强制手机版的开关，已编码好，直接拼在链接末尾）：

  ```
  ?$options=%7B%22device%22%3A%22phone%22%7D
  ```

  打开后看生成的配置：第 4 条规则应是 `RULE-SET,AWAvenue,🛑广告拦截`，全文搜不到 anti-AD，就是手机版对了。想测路由器版把 `phone` 换成 `router` 重新编码，或直接看预览。

## 注意

- **完整链接别公开分享**：链接里带后端路径段，等于进你 Sub-Store 的钥匙，谁拿到谁能拉走全部节点。只在自己设备上用，不要发到公开的地方。GitHub 里的脚本本身不含任何订阅地址/token，公开没关系。
- **脚本更新与缓存**：改脚本推到 GitHub 后，jsDelivr CDN 可能缓存旧版一段时间，Sub-Store 拉到的不一定是最新。急用时把操作链接临时换成 raw 地址（`https://raw.githubusercontent.com/506500125/clash-/main/substore/文件名.js`）立刻生效，之后再换回 jsDelivr。
- 去广告误拦某个网站：先把 🛑广告拦截组临时切到 🎯 全球直连恢复访问，再把域名加进自用直连规则（自用规则排在去广告前面，等于白名单）。
- 本地离线测试：`node operations-test.js`（本地 operations 目录），模拟路由器/手机/预览/强制分支整条链，全部通过再推 GitHub。
