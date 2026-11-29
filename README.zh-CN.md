# pi-vibe-mode

[English](./README.md)

面向 [Pi](https://github.com/earendil-works/pi-coding-agent) 的轻量可开关**纯主管（Vibe）模式**扩展，专为配合 [`pi-subagents`](https://github.com/nicobailon/pi-subagents) 设计。

## 为什么做这个

长对话里，主会话直接 `read`、`grep`、`edit`、`bash` 会迅速把源码和命令输出塞满上下文，导致过早压缩、丢失主线决策。

`pi-vibe-mode` 提供一键 `/vibe` 开关，把当前主会话切成纯主管：
- **物理摘除直接干活的工具**：从主会话活跃工具集里移除 `read` / `edit` / `write` / `bash` / `grep` / `find` / `ls` 以及浏览器/网页/交互终端工具，并附带 `tool_call` 硬拦截兜底。
- **与 `pi-subagents` 零磨合**：开启时自动激活 `subagent`、`bg_wait`、`subagent_supervisor`、`contact_supervisor` 四个配套调度工具，并去掉冗余的 `subagents_enable` 懒加载器，第一轮即可直接派活。
- **保留提示词缓存**：通过 Pi 原生 `systemPromptOptions.sections` 差分注入主管指令，不覆写完整 system prompt。
- **按会话隔离、不影响手下**：状态随会话分支持久化；`pi-subagents` 拉起的子代理是全新会话，默认关闭 Vibe 模式，照常拥有全部读写和 Shell 能力。
- **随时一键还原**：再敲一次 `/vibe` 即恢复切换前的原始工具集。

## 安装

需搭配 [`pi-subagents`](https://github.com/nicobailon/pi-subagents) 使用：

```bash
pi install npm:pi-subagents
pi install git:github.com/ninthcj/pi-vibe-mode
```

## 用法

- `/vibe`：一键开/关纯主管模式
- `/vibe on`：开启
- `/vibe off`：关闭并恢复原有工具集
- `/vibe status`：查看当前状态与活跃工具列表

开启后底栏会显示 `VIBE` 状态标。

## License

MIT
