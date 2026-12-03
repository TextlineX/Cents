# 离线浏览器测试快照（非部署产物）

- `modules.json`：本次修改后 src 的 TypeScript 转译及 SFC 模板快照。
- `dependencies.js`：来自用户上传的原始 dist，移除旧应用入口，仅暴露已编译依赖。
- `current.css`：原始 Tailwind 基础及 SVG 国旗资源 + 当前应用 CSS。
- `vue.global.js`：已有 Vue 3.5.13 完整运行库，用于模板编译；界面运行使用原始 dist 的 Vue 3.5.46 runtime。
- `loader.js`：仅供 QA 加载上述快照的模块加载器。
- `test.py`：本次实际运行的 Chromium + Playwright 测试脚本（路径相对化）。
- `test.log`、`screenshots/`：实际结果及截图。

此快照仅用于复现本轮验证。外部汇率由测试 fixture 响应，localStorage 使用测试内存适配器；未验证真实网络与实际持久化。正式入口仍为根目录 Vite 工程，不应将本目录发布为 App。TypeScript 仅转译，不能替代 vue-tsc 类型检查。测试环境 Linux / Chromium / Python Playwright，未模拟 Android 系统输入法。
