# Android / WebView 边界

当前仓库已包含 Capacitor Android Gradle 工程。CI 使用 Java 21、Android SDK 36 和
Capacitor 9 构建签名 APK。

- Web CSS 已处理 tap highlight、滚动条、焦点反馈和 overscroll 行为；保留真实输入框的选择、复制和粘贴能力。
- Android WebView 自带的 overscroll glow/stretch、原生滚动条和输入选择手柄并非全部由 CSS 控制。封装后如仍出现原生效果，在现有 `BridgeActivity` 初始化完成后对实际 WebView 设置 `isVerticalScrollBarEnabled = false`、`isHorizontalScrollBarEnabled = false`、`overScrollMode = View.OVER_SCROLL_NEVER`（Kotlin），不要在 Web 中模拟滚动。
- Android 15/16 系统栏与 IME Insets 需要根据所选 Capacitor 版本及 targetSdk 实测；不要重复叠加原生 inset 和 CSS safe-area。应用内不绘制假的系统状态栏或导航栏。
- 数字输入使用 inputmode=decimal，不绘制假系统键盘；Android 输入法实际布局由用户输入法决定。
- 验证应用前后台、旋转、键盘打开/关闭、返回键及 TalkBack。当前没有真机结果。

## 当前工程化状态

- App ID：`com.textline.cents`
- Web 资源目录：`dist`
- Capacitor：9.x
- compile SDK / target SDK：36
- Java：21
- 已接入插件：App、Haptics、Keyboard、Network、Preferences、StatusBar
- 键盘布局：`body` resize，支持全屏模式下的 resize
- 系统栏：不覆盖 WebView，由原生系统栏负责布局

## 构建命令

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Release 构建由版本 Tag 触发，发布流程见 [`RELEASE.md`](RELEASE.md)。
