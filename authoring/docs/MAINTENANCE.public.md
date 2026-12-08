# 架构图谱维护指南

本仓库有两层：authoring是唯一编辑源，site是生成的网页。目录里的机器人接口仅作架构学习；网站更新不授予机器人运行或物理验证资格。

## 开始工作

克隆HerialZhang/architecture-explorer，进入authoring。先读release.json中的website_commit和snapshot_id，再创建codex/前缀任务分支。现有本机完整网站工作区可直接作为同一内容源使用，不同时手工维护site。

没有网站依赖时，按package-lock运行npm ci --ignore-scripts --no-audit --no-fund；这只安装网站依赖，不含机器人模型。已有依赖不重复安装。本次交接没有下载依赖或权重。

## 找到唯一内容定义

- content/catalog.json：模块、148接口、来源、46映射、24正式图、原流程。稳定ID用于所有图、正文、窗口和搜索。
- content/paper/*.md、content/implementation/*.md：26章正文。主要观点关联登记来源；作者观点、源码观察、工程解释和教学示例分开。
- content/teaching-guide.json：中文角色解释和术语。
- content/walkthroughs.json：四块10站业务教学、流程补充与结果验证；不是运行记录。
- content/source-screens.json与public/source-images/<snapshot>/：335来源的固定节选截图、版本、展示范围及哈希。
- content/visual-layouts.json：已有调用图位置与正交线路；scripts/comparison-lanes.mjs按原代表边生成职责横排。当前每横排一个论文职责；完整多来源映射在工作台展示。
- src/generated/content.json：构建生成，不手工修改。src/lib/route.ts定义可分享状态。

## 修改接口说明

先定位接口稳定ID，再核对owner、版本、协议、调用双方和来源。只改说明时保留字段名、顺序、类型、端点及来源身份。结构变化是新版本内容，不能把V2至V5拼成一个消息。更新catalog后同步受影响正文；窗口、搜索、图和步骤引用同一ID，不另抄一份接口事实。

## Harness 六件事与三栏对照

`public/candidates/harness-fcf0e4ce/candidate.json` 是本候选的唯一内容定义。`reader` 定义六项职责、十二个阅读步骤、三栏文案和教学对话；`contracts` 定义真实接口，`sources` 定义固定来源，`changes` 保存十四项实际修改。沿用职责与实际修改分别标注，不能把职责说明都计为新增能力。

`scripts/build-harness-reader.mjs` 生成主阅读页；`build-harness-comparison.mjs` 将原逐项图解保留为 `comparison-records.html`。布局改 `reader.css`，浮窗逻辑复用 `comparison.js`。执行 `npm run build` 会检查六项职责、十二步、全部修改覆盖、接口/来源引用及锚点，随后构建网站。不要手改生成的 HTML。

核对三个电脑视口的首屏六卡、当前/以前/用途三栏、目录定位、图中点线、接口输入输出、关闭浮窗与直达刷新。产品身份仍为 fcf0e4ce；网页内容更新不代表机器人重新安装或运行通过。

`software_architecture` 保存四层软件图、模块权责和全部修改的归属。节点引用模块 ID，连线引用真实接口 ID；模块详情与接口索引复用 `contracts`，不另维护输入输出。接口清单按 `module_id` 分组，直接展示 `symbol`、`kind` 和 `path`。新增或改线后构建会检查正交线、不穿节点和线段不重合，并核对十四项修改在权责表中全部有位置。原始固定源码归档只存私有资料目录，公开页面只包含已选择节选。

构建按当前候选数据、交互脚本和样式内容生成资源版本标记；脚本读取数据时沿用同一标记。发布时使用同一构建产物，避免新图与旧浏览器缓存混用。原逐项图解也由同一构建流程标记。

每条接口的 `purpose` 是清单中直接可读的功能说明，`actor` 是准确负责对象，不能只写方法名。`process_flows` 定义六组真实过程，步骤说明触发、动作、交付与后续，并引用已有接口 ID；并列能力、可选入口和内部核对不能伪装成固定串行 RPC。构建核对全部清单接口都有过程位置。`duty_id` 明确关联原六项职责编号，避免顺序变化串章。旧 interaction/jobs 分组哈希保留为阅读分组，四个实际类/对象分别说明；接口分组按实际 `module_id` 只呈现一次，旧接口锚点继续可用。

## 增加对应与图

映射必须给出from_ids、to_ids、关系强度、核对范围、已覆盖/未覆盖、五方面比较和两侧来源。未找到或未核对时保留空目标，不能补造代码节点。完整映射允许多对多；代表图只显示明确登记的边，横排不能推导成任意成员两两等价。

调用图保留请求、反馈、数据和控制交付的区别。正交线不重合、不穿节点；代表对应横排还要求无交叉。若代表图增加同排多个论文职责，需同步更新横排布局和检查，不能只删除断言。

## 更新论文或源码版本

先固定新的论文版本/代码commit、原文锚点/文件符号及SHA，另建新快照数据和source-images子目录，保留旧来源与旧发布包。重新核对变更接口、字段、对应和运行范围。当前编辑数据收录f08快照，旧f49快照由完整独立静态包保留。content/versions.json登记身份；src/lib/route.ts的archiveAddress仅识别明确旧v，不替换未知版本。旧包的资源保持独立，不把旧正文重新贴上新版标签。

原始取证保存在经授权的本机/私有资料目录，不进入site或公开Git历史。已有公开包可以重建网站；重新核实原始机器人实现需要相应源码访问权限，不能由截图补造结论。

## 制作截图依据

读取固定原文或源码并核对SHA。用本机节选页保留原文段落锚点/源码行号、版本、纯文本原地址及展示范围，通过真实浏览器截图。长文档只截节选时明确说明范围；不把节选图叫作完整文件或远端当前画面。记录图片SHA和实际尺寸，更新source-screens.json。网页引用打开截图，原地址不做外部超链接。

## 运行检查和本机预览

在authoring或本机网站源目录依次运行：

```bash
npm run check:content
npm run test:journeys
npm run build
npm run preview -- --port 18747
```

预览仅绑定127.0.0.1，退出使用Ctrl+C。检查1366×768、1440×900、1920×1080电脑CSS视口。窗口缩放后通过目录重新定位再取图；图片输出像素和CSS视口分别记录。重点读Tool Interface、ExecuteAssignmentV5/TaskStepV5、定位/导航/操作/验证、全组对应、无目标、嵌套返回、搜索、分享新窗口和未知版本。

## 维护演练

在临时副本中向content/paper/01-motivation.md首段前添加“维护演练：仅用于临时副本”，运行上述检查/构建，并在预览确认该句。正式源文件、固定基线、site产物和已发布网页必须保持不变。演练结果不发布。交接时应将实际命令、截图和未通过项写入W14报告。

## 添加优化提案

第三部分目前正式提案为0。先记录问题/影响、论文与代码依据、拟改职责/接口、验证方法、讨论和状态；未讨论通过不标为已决定、已实现或已验证。提案通过也不自动改变机器人配置或授权运行。

## 制作与发布新版本

提交并确认网站源码工作区干净；完成本机生产构建。用绝对路径指向一个尚不存在的新目录：

```bash
node scripts/package-pages.mjs /absolute/path/to/new-release
```

检查新包的authoring、site和release.json。site只应含网页、必要元数据和已选截图；不含原始取证、Git目录、凭证、模型或机器人完整源码。将同一包的authoring/site/部署说明放入独立网站仓库任务分支，审阅差异与SHA后按授权更新main，再手动触发Deploy reviewed static website工作流。工作流只部署site，不在云端安装网站依赖或运行机器人程序。

记录网站源码commit、公开仓库commit、artifact_sha256、工作流运行/部署ID和地址。回读公开Git树核对全部site文件，再用公开地址检查首页、接口直链/刷新、搜索、并排对应、截图和分享。发布成功以实际工作流和公开页面为准。历史发布记录/成品保留；回滚也应明确选择旧包并重新核对，不自动重试旧部署。

## 当前范围与遗留

R03本机固定论文2611.18359v1、代码f08a69fee82977631da3e74e834739315a14a504；旧f49包与发布历史仍保留。本机新版尚未发布，公开结果以实际部署记录为准。界面是电脑端连续阅读/完整目录/单浮窗。P8装配、真实定位/导航/三机物理任务不在网站验收内。大主JS包及按需截图体积如release.json所列；未承诺移动端、跨浏览器长时压力或特定网络延迟。

部署流程分为upload和deploy两个任务，deploy通过needs: upload等待制品任务完成；云端不构建网页。2026-11-27曾出现上传成功而紧随其后的制品查询返回0的失败，已保留原日志；采用官方推荐的独立发布任务，不加入自动重试或延时脚本。以后发生部署失败，先读取真实上传/发布日志再处理，不将旧成功记录替代本轮结果。

## Harness 权责与过程的图解

候选 `public/candidates/harness-fcf0e4ce/candidate.json` 的 `software_architecture.flow_atlas` 定义逻辑总图、7 组权责、6 张职责泳道图和文献说明。每笔交接引用已有接口 ID；接口合同仍由同文件 `contracts` 唯一维护。未单独画出的接口继续在 `process_flows` 和完整清单阅读。

图解渲染位于 `scripts/lib/harness-flow-atlas.mjs`，由 `scripts/build-harness-reader.mjs` 使用。修改泳道和交接时保持条件分支、实际调用与职责分组的区别，不把教学协作图写成实测日志。运行 `npm run build` 检查引用与生成，再实际复核点线详情、关闭返回及三个电脑视口。


Harness 左侧三级目录直接从 `software_architecture.process_flows` 生成：职责总览 → 六项职责 → 各过程分支。标题、顺序及锚点复用同一份内容定义；不要在目录另抄一份过程清单。目录保持展开，点击只在当前长页滚动；当前分支及所属职责会分别标明。修改后核对直达刷新、前进/后退、关闭详情回到原分支，以及侧栏独立滚动时父级标题是否遮挡。
