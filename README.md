# Cents

正式工程已迁移至 Vue 3、TypeScript、Vite 和 Capacitor。当前阶段覆盖工程化、交互、
汇率数据接入以及 Android 原生工程初始化。

## Development

```bash
npm install
npm run dev
```

打开 `http://localhost:4173` 查看页面。

## Checks

```bash
npm test
npm run build
```

`npm test` 覆盖 BigInt 精确换算、舍入、分组格式化和金额输入清洗。

项目包名为 `cents`，Android 用户可见名称为 `Cents`。

## Android

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

Android 工程使用 `com.textline.cents`，键盘、系统栏、网络状态、触觉反馈和本地偏好插件
已经接入。真机交互验收和 APK 发布签名尚未完成。

## Data

- 汇率 API：`https://open.er-api.com/v6/latest/CNY`
- 偏好和汇率缓存：浏览器 `localStorage`
- 离线时保留上次成功缓存；没有缓存时显示不可用状态
- 国旗 SVG 来源：`HatScripts/circle-flags`（MIT），资源随 Vite 构建本地打包，支持离线加载
- 项目图标：`src/assets/brand/cents.svg`，同时用于 Web favicon 和 Android 图标

## Source layout

```text
src/
├── components/       页面组件和图标
├── composables/      偏好持久化和汇率请求
├── constants/        货币目录和文案
├── utils/            精确数值换算
├── App.vue
├── main.ts
└── styles.css
```

根目录中保留了上一版原型文件，正式入口是 `index.html` 加 `src/main.ts`。
