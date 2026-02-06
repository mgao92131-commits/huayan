# UI 设计规范（统一样式基线）

本项目使用 `src/style.css` 中的 `ui-*` 公共样式类作为统一视觉基线。新增功能页面必须优先复用，不要重复写局部样式。

## 1. 设计令牌（Design Tokens）
- 颜色：使用 `--brand-*`、`--success-*`、`--warn-*`、`--danger-*`、`--neutral-*`。
- 间距：使用 `--space-1` 到 `--space-5`。
- 圆角：使用 `--radius-sm|md|lg`。
- 字号：使用 `--font-xs|sm|md|lg`。
- 状态色：统一映射 `idle / editing / complete / warning / failed`。

## 2. 页面骨架（必须复用）
- 页面容器：`ui-page`，带底部固定条时加 `ui-page--fixed-bar`。
- 页头：`ui-header` + 返回链接 `ui-back-link`。
- 信息卡：`ui-panel`，浅色信息卡用 `ui-panel ui-panel--soft`。
- A/B 区：`ui-ab-grid` + `ui-sample-card`（错误态 `ui-sample-card--error`）。
- 输入：`ui-field` + `ui-input-wrap`。
- 提示：`ui-message ui-message--error|warn`。
- 状态标签：`ui-status-pill ui-status-pill--{state}`。
- 底部操作：`ui-bottom-bar`（固定 `ui-bottom-bar--fixed`，粘性 `ui-bottom-bar--sticky`）+ `ui-btn`。

## 3. 新功能页面模板
1. 用 `ui-page` 搭骨架。  
2. 用 `ui-panel` 放公式/说明。  
3. 用 `ui-ab-grid` 做 A/B 录入。  
4. 用 `ui-bottom-bar` 做结果与主操作。  
5. 只保留业务专属样式（例如进度条、特殊图表），其余统一复用。

## 4. PR 自检清单
- 是否复用了 `ui-*` 公共样式（而非重复写同类 CSS）？
- 状态颜色和文案是否与既有页面一致？
- 移动端是否满足：默认 A/B 并排，超窄屏自动单列？
- 按钮、输入框、底部结果条的视觉是否与酸值/煤化验一致？
