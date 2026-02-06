# 化验计算工作台

移动端优先的 Vue 静态网页，一期提供煤化验 5 项核心计算：

- 全水分 `Mt`
- 水分 `Mad`（含外水 `Mf`）
- 灰分 `Aad`
- 挥发分 `Vad`
- 固定碳 `FCad`

## 启动与构建

```bash
npm install
npm run dev
```

常用命令：

- `npm run test:unit`：运行公式与重复性判定单元测试
- `npm run lint`：运行 TypeScript 类型检查
- `npm run build`：构建生产静态文件到 `dist/`
- `npm run preview`：本地预览构建结果

## 交互特性

- 首页宫格入口，已上线工艺水EG、DEG、催化剂、酸值、煤化验
- 5 页分步流程：`MT → MAD → AAD → VAD → 综合结果`
- 每项支持 A/B 平行样，自动重复性判定
- 每页底部固定结果条显示当前项目平均值与状态
- 会话草稿自动暂存（`sessionStorage`）
- 全局最近记录仅保留 1 条（`localStorage`）

## 工艺水 EG 功能

- 页面：`/#/process-water-eg`
- 公式：`EG% = (V0 - V) × C × 3.104 / m`
- 输入：`V0(空白体积) / V(样品体积) / C(Na2S2O3浓度) / m(样重)`
- 输出：EG 含量 `%`（保留 4 位小数，支持负值显示）

## 催化剂功能

- 页面：`/#/catalyst/sb2eg3`
- 公式：`Sb2(EG)3% = V × C × 10.585 / m`
- 输入：`V(KBrO3 体积) / C(KBrO3 浓度) / m(样重)`
- 输出：乙二醇锑含量 `%`（保留 4 位小数）

## UI 统一规范

- 统一样式基线：`src/style.css` 中的 `ui-*` 公共类
- 页面开发规范：`doc/UI设计规范.md`
