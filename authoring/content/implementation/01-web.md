# 01 从用户目标到任务预览

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.01-web -->
## 先认识风行·天枢系统的整条工作链

**工程解释**　这里把固定代码版本称为“风行·天枢系统”。这是网站栏目命名，Git仓库、包名、ROS端点和代码版本都保持原样。系统的核心任务是：把人的目标组织成可追踪的多机任务，再由每台RobotApp执行明确步骤，最后汇总证据判断目标。

| 你看到的层次 | 负责回答的问题 | 传给下一层什么 | 回来什么 |
| --- | --- | --- | --- |
| Web与协同平台网关 | 人想做什么，是否确认这版计划 | 目标文本、请求身份、已确认revision/hash | 计划、mission状态与结果 |
| SystemApp | 谁做、先后顺序、资源够不够、目标达到没有 | 单机Assignment及明确的执行上下文 | 进度、终态、证据和当前事实 |
| 每台机器人的RobotApp | 这台机器怎样推进步骤并调用能力 | 导航/操作等目标，再交给本地执行链 | 能力结果、失败原因及剩余责任 |
| HAL/SAL与本体执行 | 统一命令如何落到这副身体 | 命名轴/设备命令、明确的控制身份 | 实际测量、命令/停止回执 |
| 设备、仿真与展示 | 世界怎样变化，画面反映哪份状态 | 原生状态与显示快照 | 测量、积分计数、只读画面 |

SystemApp与RobotApp是两种分工：前者组织跨机器人任务，后者管理一台机器人的执行。SystemApp可以调用多个RobotApp；同一RobotApp内部又有多个能力模块。框图中的职责、实际进程、部署容器是三个不同问题，不能用方框数量推断进程数量。

**先记住四种“完成”**：HTTP/ROS接收请求，只说明请求到达；规划READY，只说明计划可以审阅；Action终态，说明这次执行调用结束；目标验证SATISFIED，才说明指定目标在该证据范围内满足。下面先从用户入口看第一段，再进入两套App的大架构。

依据：[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[operator_routes](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/operator_routes.py#L10-L280)；[InteractionGateway](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/server.py#L15-L216)；[SystemPlanJobs](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/jobs.py#L13-L920)；[LiveAccess](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/live_access.py#L7-L40)；[PlanningService](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/proposals.py#L22-L1914)；[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[InteractionAPI](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/api.py#L10-L147)；[compile_plan](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/graph.py#L85-L131)。

<!-- claim:claim.impl.web.01 -->
## 三个HTTP层次各做什么

**源码观察**

浏览器的任务面板调用`/api/operator/plans`，发送外层`source_run="live"`和`payload`。协同平台的operator_routes检查写入条件并解包，然后转交System的`/agent/plans`。SystemPlanJobs才创建规划作业。因此网页后端、System HTTP接口和RobotApp ROS接口是不同边界，不能把一个地址当成贯穿全系统的函数。

来源：[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[operator_routes](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/operator_routes.py#L10-L280)；[InteractionGateway](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/server.py#L15-L216)；[SystemPlanJobs](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/jobs.py#L13-L920)；[LiveAccess](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/live_access.py#L7-L40)。

<!-- claim:claim.impl.web.02 -->
## 规划与执行是两个动作

**源码观察**

输入目标后先得到plan_id与规划状态；READY说明有了可供审阅的图。点击执行时提交保存图的`revision`和`hash`，PlanningService再核对图内容、运行身份和业务绑定，最后调用TeamRuntime.submit。源码中的production规划类别明确不可执行。模型生成了文字或画出了图，都不会自行证明任务已执行。

来源：[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[PlanningService](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/proposals.py#L22-L1914)。

<!-- claim:claim.impl.web.03 -->
## 全局态势读取共享结果

**源码观察**

页面读取`/api/runs`和`/api/snapshot`，任务面板读取System mission和当前计划。不是每个浏览器窗口都自行创建一套任务状态。界面使用delivery_mode、源run及session_id判断LIVE身份；归档数据可供复看，但LiveAccess限制它发起执行。

来源：[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[LiveAccess](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/live_access.py#L7-L40)；[InteractionAPI](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/api.py#L10-L147)。

<!-- claim:claim.impl.web.04 -->
## 一次实验室导览请求如何学习

**教学示例**

可以把“依次介绍四个区域，等待确认后继续”作为将来规划输入示例。此处只沿现有公开链解释输入、预览和确认；没有向服务器提交该文本，也没有宣称main已具有经过验收的四区三机导览任务。讲解内容、站点和本体能力仍需相应业务配置。

来源：[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[PlanningService](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/proposals.py#L22-L1914)；[compile_plan](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/graph.py#L85-L131)。

## 本章接口入口

- [浏览器提出规划目标](interfaces.md#impl-web-plan-request) · `impl.web.plan-request`
- [System 规划作业入口](interfaces.md#impl-system-agent-planning) · `impl.system.agent-planning`
- [确认固定版本并执行](interfaces.md#impl-system-execute-plan) · `impl.system.execute-plan`
- [Mission 查询与控制 HTTP](interfaces.md#impl-system-mission-http) · `impl.system.mission-http`
- [全局态势快照读取](interfaces.md#impl-web-global-snapshot) · `impl.web.global-snapshot`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-01-web -->
## 输入进入任务，结果回到态势

**源码观察 · 固定 main f08a69fee829**

文字与声音最后都进入已有规划与执行接口。语音消息返回request_id、turn与trace，只说明交互流程已受理；任务仍需形成READY预览并确认固定版本。主生产任务与perception/workpiece-inspection侧路分开呈现，侧路检测不会代替主任务的进度。

RSI实验和归档、Real2Sim媒体作业是不同入口。页面能播放归档或展示场景，不证明当前机器人已经执行这些动作。

依据截图：[task.py · _execute_request](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/workers/task.py#L683-L771)。
