# Windows Chrome 字体替换

让 Chrome 在网页指定苹方 SC 或微软雅黑时优先使用本机的 **Noto Sans SC**，同时保留网页原有的字体顺序。脚本通过篡改猴（Tampermonkey）运行，不修改 Windows 字体或 Chrome 默认字体设置。

## 选择版本

两个版本只需安装一个。想替换小红书等网站通过 `system-ui` 调用的微软雅黑 UI，选 **1.2.0**。

| 版本 | 适用场景 | 源码 |
| --- | --- | --- |
| [安装 1.2.0](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.2.0.user.js) | 包含 1.1.0 的功能，额外处理 `system-ui`，并跟踪动态加载的内容 | [查看](./NotoSansSC-1.2.0.user.js) |
| [安装 1.1.0](https://raw.githubusercontent.com/sakuralggm/windows-chrome-font-replacement/main/NotoSansSC-1.1.0.user.js) | 只处理网页明确指定的苹方 SC、微软雅黑及微软雅黑 UI，保留 `system-ui` 的原始显示 | [查看](./NotoSansSC-1.1.0.user.js) |

## 安装与停用

1. 在 Windows 上安装 [Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC)，在 Chrome 中安装 [篡改猴](https://www.tampermonkey.net/)。如果刚安装字体，请完全退出并重新打开 Chrome。
2. 确认篡改猴可以运行用户脚本，点击上表中的安装链接，在篡改猴页面确认安装。如果浏览器直接显示源码，也可以在篡改猴中新建脚本，用完整源码替换默认内容并保存。
3. 刷新已经打开的网页。要恢复原样，在篡改猴中停用该脚本并刷新网页。

两个版本使用相同的脚本名称和命名空间。切换版本时，请确认篡改猴中启用的是目标版本。

## 哪些文字会改变？

两个版本都会替换匹配到目标字体的中文、英文、数字和标点。网页排在目标字体之前的字体仍然优先。

| 网页的 `font-family` | 预期效果 |
| --- | --- |
| `"PingFang SC", sans-serif` | 中英文和数字优先使用 Noto Sans SC |
| `Arial, "Microsoft YaHei", sans-serif` | Arial 能显示的字符继续用 Arial，原本交给微软雅黑的字符优先用 Noto Sans SC |
| `system-ui, sans-serif` | 1.1.0 保持原样。1.2.0 仅对实测命中微软雅黑 UI 的字符范围优先使用 Noto Sans SC |
| `Consolas, monospace` | 保留原有的等宽字体顺序 |

## 1.2.0 的匹配范围

`system-ui` 由浏览器和操作系统共同选择实际字体。1.2.0 使用在中文 Windows、Chrome 159 上实测并与微软雅黑 UI 字体文件核对过的字符范围，在原字体列表的 `system-ui` 前加入受限的 Noto Sans SC 字族。原来的 `system-ui` 仍负责回退。

- 测试环境中，英文字母、数字和常见标点也会匹配微软雅黑 UI，因此它们也会替换。小红书实测中，标题、作者名和点赞数使用 Noto Sans SC，表情仍使用 Segoe UI Emoji。
- 脚本使用预先测得的范围，无法在运行时逐字读取 Chrome 最终选择的字体。Windows 语言、浏览器版本、已安装字体及组合字符都可能影响结果。Noto Sans SC 缺少字形时，浏览器会继续尝试后续字体。
- 1.2.0 会检查页面的字体样式并监听元素变化。如果只需要替换明确指定的字体，选 1.1.0 即可。

## 验证效果

在 Chrome 中右键点击文字，选择「检查」，在「计算样式」（Computed）底部查看「渲染的字体」（Rendered Fonts）。同一段文字可能由多个字体共同渲染，只看 CSS 中的 `font-family` 无法确认实际字形来源。

两个脚本都在篡改猴获准访问的 HTTP 和 HTTPS 页面上运行，使用本地字体，不下载字体或上传网页内容。仓库不包含字体文件。
