# Windows Chrome 字体替换

让 Chrome 在网页指定苹方 SC 或微软雅黑时优先使用本机的 **Noto Sans SC**，同时保留网页原有的字体顺序。脚本通过篡改猴（Tampermonkey）运行，不修改 Windows 字体或 Chrome 默认字体设置。

## 选择版本

推荐 **1.3.5**，支持在线网页和本地 HTML 文件，保留 1.3.4 的防闪动优化。只需启用一个版本。

| 版本 | 适用场景 | 源码 |
| --- | --- | --- |
| [安装 1.3.5](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.5.user.js) | `-apple-system` 和 `system-ui` 共用替换规则 | [查看](./NotoSansSC-1.3.5.user.js) |
| [安装 1.3.4](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.4.user.js) | 通用版，优化字体变量、带引号的字族和分批复查 | [查看](./NotoSansSC-1.3.4.user.js) |
| [安装 1.3.3](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.3.user.js) | 保留 1.3.2 的滚动修复，识别带单引号或双引号的 `system-ui` | [查看](./NotoSansSC-1.3.3.user.js) |
| [安装 1.3.2](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.2.user.js) | 保留 1.3.1 的功能，避免滚动距离变化反复触发字体替换 | [查看](./NotoSansSC-1.3.2.user.js) |
| [安装 1.3.1](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.1.user.js) | 保留 1.3.0 的字体替换和性能优化，新增本地 `.html` 和 `.htm` 文件支持 | [查看](./NotoSansSC-1.3.1.user.js) |
| [安装 1.3.0](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.3.0.user.js) | 沿用 1.2.0 的字体映射，减少大范围样式变化时的重复检查 | [查看](./NotoSansSC-1.3.0.user.js) |
| [安装 1.2.0](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.2.0.user.js) | 包含 1.1.0 的功能，额外处理 `system-ui`，并跟踪动态加载的内容 | [查看](./NotoSansSC-1.2.0.user.js) |
| [安装 1.1.0](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.1.0.user.js) | 只处理网页明确指定的苹方 SC、微软雅黑及微软雅黑 UI，保留 `system-ui` 的原始显示 | [查看](./NotoSansSC-1.1.0.user.js) |

## 安装与停用

1. 在 Windows 上安装 [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC)，在 Chrome 中安装 [篡改猴](https://www.tampermonkey.net/)。如果刚安装字体，请完全退出并重新打开 Chrome。
2. 确认篡改猴可以运行用户脚本，点击上表中的安装链接，在篡改猴页面确认安装。如果浏览器直接显示源码，也可以在篡改猴中新建脚本，用完整源码替换默认内容并保存。
3. 刷新已经打开的网页。要恢复原样，在篡改猴中停用该脚本并刷新网页。

所有版本使用相同的脚本名称和命名空间。切换版本时，请确认篡改猴中启用的是目标版本。

## 1.3.5 的系统字体映射

在 Windows Chrome 中，`-apple-system` 和 `system-ui` 使用相同的 Noto Sans SC 字符范围和字重映射。脚本直接为 `-apple-system` 注册本地字体，支持带引号和不带引号的写法，无需额外扫描页面。范围之外的字符仍按网页原来的字体列表回退。

例如 `TwitterChirp, -apple-system, Arial, sans-serif` 会优先使用 TwitterChirp 能显示的字形，再按上述规则匹配 Noto Sans SC。此规则适用于所有匹配的网页，不根据语言标签区分中日文，因此也可能改变日文中的汉字和假名。

## 1.3.4 通用版

- 按可读样式表中的字体依赖关系处理适合替换的 CSS 变量，保留原有字体顺序。无需按网站域名启用。
- 对带引号的 `"system-ui"` 或 `'system-ui'` 使用本地 FontFace 映射，减少逐段标记。对普通 `system-ui` 保留受字符范围限制的替换规则。
- 跨域样式等情况仍需检查元素。复查时保留尚未处理的标记，在同一批同步操作内完成当前批次的读取和写回，减少字体短暂切回原样的情况。

在 Windows Chrome 的两次 ChatGPT 消息页加载测试中，跟踪的正文宽度保持稳定。加载历史消息时，页面仍可能调整滚动位置。在线文档的性能收益取决于页面如何指定字体和更新段落。

## 1.3.3 的字体匹配修复

部分微信公众号文章在不同段落使用不同的字体列表。例如，后半段可能将 `"system-ui"` 放在 `"PingFang SC"` 前面。在测试用的 Windows Chrome 环境中，这种写法会优先命中微软雅黑 UI，旧版脚本会漏掉这些段落。

1.3.3 同时识别 `system-ui`、`"system-ui"` 和 `'system-ui'`，只匹配完整字族名。脚本沿用原有的字符范围和字重映射，排在目标字族之前的字体仍然优先。

## 1.3.2 的滚动修复

Grok 滚动时会不断更新以像素表示的滚动距离。旧版会因此移除并重新添加字体标记，导致正文在 Noto Sans SC 和微软雅黑 UI 之间切换。

1.3.2 在比较行内样式时，忽略 `--scroll-area-overflow-x-start`、`--scroll-area-overflow-x-end`、`--scroll-area-overflow-y-start` 和 `--scroll-area-overflow-y-end` 的纯像素值。其他自定义属性和字体声明仍会触发检查。升级后请刷新已打开的网页。

## 本地 HTML 文件（1.3.1 及以上）

1. 在 Chrome 中打开 `chrome://extensions/`，找到篡改猴，进入「详细信息」，开启「允许访问文件网址」。这是扩展级权限。
2. 用 Chrome 打开本地 `.html` 或 `.htm` 文件，例如 `file:///C:/Docs/demo.html`。已打开的文件刷新后生效。

1.3.1 新增 `file:///*.html` 和 `file:///*.htm` 两条匹配规则，仅在页面内替换字体，不改写硬盘上的文件。通过 `http://localhost` 打开的页面沿用原有的 HTTP 匹配规则，无需文件访问权限。

## 哪些文字会改变？

所有版本都会替换匹配到目标字体的中文、英文、数字和标点。网页排在目标字体之前的字体仍然优先。

| 网页的 `font-family` | 预期效果 |
| --- | --- |
| `"PingFang SC", sans-serif` | 中英文和数字优先使用 Noto Sans SC |
| `Arial, "Microsoft YaHei", sans-serif` | Arial 能显示的字符继续用 Arial，原本交给微软雅黑的字符优先用 Noto Sans SC |
| `system-ui, sans-serif` | 1.1.0 保持原样。1.2.0 及后续版本仅对实测命中微软雅黑 UI 的字符范围优先使用 Noto Sans SC |
| `Consolas, monospace` | 保留原有的等宽字体顺序 |

## 1.2.0 及后续版本的匹配范围

`system-ui` 由浏览器和操作系统共同选择实际字体。从 1.2.0 起，脚本使用在中文 Windows、Chrome 159 上实测并与微软雅黑 UI 字体文件核对过的字符范围，在原字体列表的 `system-ui` 前加入受限的 Noto Sans SC 字族。原来的 `system-ui` 仍负责回退。

- 测试环境中，英文字母、数字和常见标点也会匹配微软雅黑 UI，因此它们也会替换。小红书实测中，标题、作者名和点赞数使用 Noto Sans SC，表情仍使用 Segoe UI Emoji。
- 脚本使用预先测得的范围，无法在运行时逐字读取 Chrome 最终选择的字体。Windows 语言、浏览器版本、已安装字体及组合字符都可能影响结果。Noto Sans SC 缺少字形时，浏览器会继续尝试后续字体。
- 1.2.0 及后续版本会检查页面的字体样式并监听元素变化。如果只需要替换明确指定的字体，选 1.1.0 即可。

## 1.3.0 的性能优化

1.3.0 优先在当前页面内存中修改可读样式表里的 `font-family` 声明。遇到跨域样式表或复杂的字体变量时，脚本会分批检查元素的计算样式。大容器连续切换类名时会合并检查，字体切换可能略有延迟。

在 Windows Chrome 159 的本地模拟编辑器中，1,000 个段落包含约 10,000 个元素。中文输入与协作更新同时发生时，无脚本和 1.3.0 从 `beforeinput` 到下一帧回调的 P95 均为 7.5 毫秒。连续切换整个编辑区的类名时，可读样式表下的帧间隔 P95 从 1.2.0 的 47.4 毫秒降至 8.5 毫秒，跨域样式表下从 46.3 毫秒降至 33.9 毫秒。

这些结果来自本地模拟，不包含在线文档服务、系统输入法候选窗和最终绘制耗时。部分使用字体变量的页面首次加载时可能比 1.2.0 慢。

## 验证效果

在 Chrome 中右键点击文字，选择「检查」，在「计算样式」（Computed）底部查看「渲染的字体」（Rendered Fonts）。同一段文字可能由多个字体共同渲染，只看 CSS 中的 `font-family` 无法确认实际字形来源。

所有版本都在篡改猴获准访问的 HTTP 和 HTTPS 页面上运行，使用本地字体，不下载字体或上传网页内容。仓库不包含字体文件。
