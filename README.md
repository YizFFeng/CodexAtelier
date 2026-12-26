# Codex Atelier

[YizFFeng](https://github.com/YizFFeng)　/　[桌面个性化](https://github.com/YizFFeng#桌面个性化) · [仅限非商业使用](LICENSE)

Windows 上的非官方 Codex 风景主题伴随程序。12 套原创插画可在对话窗口内切换，主对话区与左侧栏的动画可以分别关闭。主题、透明度、画面裁切和动效设置保存在本机。

[插画预览](docs/volume-2.png) · [下载 Windows x64 预览版](https://github.com/YizFFeng/CodexAtelier/releases/latest) · [安全说明](SECURITY.md)

> 非官方、未签名的预览版。当前仅适配 Microsoft Store 的 OpenAI.Codex 26.1218.6710.0 浅色模式。只想看插画时，可下载发行页的 `Atelier-Vol2.html` 单独打开。

![模拟对话页中的樱语春和与选景面板](docs/preview.png)

*预览图来自离线模拟页面，文字是测试样例。*

## 运行条件

- Windows x64，安装 .NET 8 Desktop Runtime x64。
- 当前适配目标为 Microsoft Store 的 OpenAI.Codex 26.1218.6710.0，浅色模式。启动前校验包身份、入口签名与三个核心文件的 SHA-256。客户端更新后，未通过核验的版本不会接入。
- 0.2.1 预览版支持自定义 `CODEX_HOME`。官方客户端沿用启动时的环境变量。Atelier 不读取、迁移或改写该目录的内容。自定义 Electron 用户数据目录与额外启动参数仍受限制。
- 程序未做代码签名。构建和离线测试可以在没有安装 Codex 的环境中运行。真实冷启动、长时间资源占用、客户端升级及多显示器行为需要在匹配的电脑上实测。

## 日常使用

1. 解压后保留同目录中的程序和三个运行文件。先退出其他美化工具的自动加载服务，避免两个工具同时接管启动。
2. 保存工作，从应用菜单完全退出 Codex。运行 `CodexAtelier.exe`，首次使用会说明启动参数并请求同意。如果 Codex 已在运行，可选择等待手动退出。等待期间可通过托盘菜单取消，最长两小时。
3. 等待官方窗口打开，点击对话区右上角的山景图标。点选缩略图即可保存，切换对话无需再次操作。两侧动效分别开关，共用强度。插画透明度调到 100% 时只保留可选的侧栏动画。
4. 右键托盘图标可暂停美化。退出官方客户端后伴随程序随之退出。点窗口的 × 有时只会隐藏窗口，建议用菜单里的退出命令。
5. 以后通过伴随程序启动才能加载动态主题。原来的官方入口、快捷方式和安装文件保持不变。希望恢复原生界面时，先正常退出，再从官方入口启动。

| 主题 | 动效 |
| --- | --- |
| 暖日冬阳 | 飘雪、湖面反光 |
| 云海晴空 | 飞鸟、海面波光 |
| 森屿书院 | 落叶、萤火 |
| 晨曦紫雾 | 星光、流星、湖面光影 |
| 云墨雅白 | 飞鸟、水波 |
| 樱语春和 | 飘落花瓣、湖面粼光 |
| 霓虹雨巷 | 斜雨、积水涟漪 |
| 鲸游深海 | 鱼群、气泡 |
| 麦浪风车 | 旋转的叶片、飞蝶 |
| 长安灯会 | 天灯、烟花 |
| 环星远航 | 飞船、星尘 |
| 柠檬汽水 | 柠檬片、汽泡 |

![第二辑六套风景](docs/volume-2.png)

运行 `python artwork/gallery.py` 可在 dist 目录生成独立动画画廊。画廊有放大与暂停功能，无需接入客户端。

## 本地数据与边界

仅为本次启动建立匿名调试管道。管道具有控制窗口的能力，请只使用可信来源的程序。伴随程序不提供网络服务，不接受外部主题脚本，不配置开机启动。不要在宿主仍在工作时强行结束伴随程序，管道中断可能导致窗口消失。更多细节见 [安全说明](SECURITY.md)。

- 启动同意记录和每次启动的备份在 `%LOCALAPPDATA%\CodexAtelier`。删除其中的 `pipe-consent-v1.txt` 可在下次启动时重新询问。
- 偏好沿用当前工作区的 `codex-atelier.scene.v1` 和 `codex-atelier.chat-art.v1`。清除浏览器存储可能会重置选择。切换电脑时不会自动同步。
- 不收集遥测，不读取对话文本或账户凭据。请勿将本机运行记录提交到仓库。

## 本地构建与测试

准备 .NET 8 SDK 和 PowerShell 7。在仓库根目录运行以下命令。

```powershell
./build.ps1
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/renderer.py
```

构建产物在 `dist` 下。运行时无第三方 NuGet 依赖。Python 和 Playwright 只用于测试。若已经有兼容浏览器，可设置环境变量 `CHROMIUM_PATH` 指向浏览器程序。可选的 `dotnet dist/Atelier-Windows-x64/CodexAtelier.dll --verify` 只核验本机商店安装及启动环境。

[维护与验收](docs/maintenance.md) · [来源与发布说明](NOTICE.md)

本项目独立开发，与 OpenAI 没有隶属或背书关系。

## 许可与第三方组件

[个人非商业许可](LICENSE)

允许非商业使用和修改。分发改版须署名、采用相同许可并提供完整对应源码。
