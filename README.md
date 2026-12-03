# Currency Converter

正式工程已迁移至 Vue 3、TypeScript 和 Vite。当前阶段覆盖工程化、交互和汇率数据接入，
Android/Capacitor 工程将在下一阶段加入。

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

## Data

- 汇率 API：`https://open.er-api.com/v6/latest/CNY`
- 偏好和汇率缓存：浏览器 `localStorage`
- 离线时保留上次成功缓存；没有缓存时显示不可用状态
- 国旗 SVG 来源：`country-flag-icons`（MIT）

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
