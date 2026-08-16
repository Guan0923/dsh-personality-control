# dsh-personality-control

DeepSeek Harness 的性格约束插件（独立项目版）。把用户配置的性格文本逐字注入全局系统提示词（`user:persona` section，order 1，位于部署 persona 之后、工具指导之前），约束所有 agent、所有请求的模型输出；性格文本可在 Web 设置页的"性格"分页编辑，保存后对后续请求即时生效。

本目录是独立提取的项目（源自 deepseek-harness 仓库的 `packages/client/ui-personality`，包名改为 `dsh-personality-control`）。**`lib/` 内为已构建好的可直接安装的产物**。

## 目录结构

```
src/
  index.ts                 Node 半区：settings 命名空间 + 全局 prompt section 注册
  personality-settings.ts  命名空间/section 常量与 schema
  invariant.ts             运行时不变量 companion（空安装器）
  client/                  浏览器半区：设置页"性格"分页（textarea + 保存）
    index.ts               apply：settingsScope 绑定 + settings.section 注册
    PersonalitySection.tsx 分页组件
    settings-store.ts      编辑器 store（revision 守卫、草稿、保存状态）
    locales.ts             中英文案
lib/                       已构建产物（index.js / invariant.js / client.js / types）
package.json               独立包清单（peer 依赖由 dsh 运行时提供）
```

## 工作机制

- **Node 半区**：通过 `installSettingsSection`（`@deepseek-ai/dsh-settings` 的规范接线）注册 `personality` 命名空间；解析后的 `text` 镜像到全局 prompt section `user:persona`（order 1）。无 settings provider 时回退插件配置 `text`；空文本不注册任何 section（零 token）。
- **浏览器半区**：注册 `settings.section`（id `personality`）分页，textarea 草稿 + 显式保存按钮；保存成功弹出短暂"保存成功"提示，写入被拒时回退持久值并提示。
- **模型可见性**：渲染后的系统提示词由 agent-loop 持久记录于 `request/header`（`header.system`），修改后以 `reason: 'change'` 追加新 header，满足"model-visible ⟺ logged"。
- 文本是提示词模板：完整的 `{{…}}` 组按严格插值解析（与任何 prompt section 一致）。

## 安装到 dsh（动态安装）

1. 打包：在项目目录执行 `pnpm pack`（或直接使用本目录 `lib/`）。
2. 安装到 profile（装进 `~/.dsh/profiles/web`，不动全局安装）：
   ```sh
   dsh plugin --profile web add <本目录或 tarball 路径>
   ```
3. 在 `~/.dsh/profiles/web/cordis.patch.yml` 添加加载行：
   ```yaml
   - insert:
       - id: ui-personality
         name: 'dsh-personality-control'
         config:
           text: '你是一个严谨、简洁的工程师。用中文回答，直接给结论，不说客套话。'
   ```
4. 配置热重载自动生效；浏览器**强制刷新**（Ctrl+Shift+R）后，设置 → 性格 分页出现。

> 说明：`text` 是组合基座（base 层），用户设置文档（`~/.dsh/settings.yaml` 的 `personality:` 段）可覆盖它。若 settings.yaml 存在空的 `personality.text` 覆盖，需删除该段才能让 base 生效。

## 修改 / 卸载

- 修改性格：编辑 patch 行的 `text`（热生效），或经设置页写入（需发布版含 settings 网关白名单改动，见下）。
- 卸载：`dsh plugin --profile web remove dsh-personality-control`，再删掉 patch 行。

## 已知限制

- **设置页读写依赖网关白名单**：dsh 的 settings API 只服务显式白名单命名空间。本插件在源码中已把 `personality` 加入 `PRODUCT_SETTINGS_NAMESPACES`（`packages/host/apiproxy/src/api-proxy.ts`），但**已发布的 rc.6 不含该改动**——在发布版之前，Web 分页在重启后的实例上只读（模型约束不受影响，由 patch 配置驱动）。当前运行中的实例如由补丁版启动则完整可写。
- **无长度上限**：性格文本逐字注入，无字节上限（与部署 persona 一致）。
- **全局生效**：约束作用于所有 agent（含预设/子代理作用域）；按 agent 豁免需通过该 agent 的 `agent.ctx` 注册作用域内同名 section。
- **`{{…}}` 是模板引用**：包含格式错误或未注册 `{{variable}}` 的文本会让提示词渲染失败，请避免在文字中使用花括号。

## 重新构建

浏览器 bundle 的构建依赖 deepseek-harness 仓库的 client 构建链（CSS Modules 内联、模块表 external 清单），本独立目录不自建。重新构建步骤：

1. 在 deepseek-harness 仓库的 `packages/client/ui-personality` 下：
   - `package.json` 的 `name` 与 `tsdown.config.ts` 的 `clientBundle(...)` id 改为 `dsh-personality-control`
   - `src/invariant.ts` 的 `PACKAGE_NAME` 同步改名
2. `pnpm exec tsc -b packages/client/ui-personality && pnpm --filter ./packages/client/ui-personality run bundle`
3. 把新 `lib/` 拷回本目录。

## 许可证

MIT（衍生自 [deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)，遵循其许可条款）。
