# Android / WebView 边界

当前仓库只有 Web 工程，未包含 Android Gradle 工程；以下是后续原生封装验收要求，不代表已实施原生修改。

- Web CSS 已处理 tap highlight、滚动条、焦点反馈和 overscroll 行为；保留真实输入框的选择、复制和粘贴能力。
- Android WebView 自带的 overscroll glow/stretch、原生滚动条和输入选择手柄并非全部由 CSS 控制。封装后如仍出现原生效果，在现有 `BridgeActivity` 初始化完成后对实际 WebView 设置 `isVerticalScrollBarEnabled = false`、`isHorizontalScrollBarEnabled = false`、`overScrollMode = View.OVER_SCROLL_NEVER`（Kotlin），不要在 Web 中模拟滚动。
- Android 15/16 系统栏与 IME Insets 需要根据所选 Capacitor 版本及 targetSdk 实测；不要重复叠加原生 inset 和 CSS safe-area。应用内不绘制假的系统状态栏或导航栏。
- 数字输入使用 inputmode=decimal，不绘制假系统键盘；Android 输入法实际布局由用户输入法决定。
- 验证应用前后台、旋转、键盘打开/关闭、返回键及 TalkBack。当前没有真机结果。
