# 02 SystemApp怎样组织和跟踪任务

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.02-system -->
## SystemApp大架构：从组织任务到验证结果

**工程解释**　SystemApp接收人的目标，掌握机器人目录与当前事实，把提案编译成任务图，并跟踪每个节点。它输出的主要执行载荷是单机任务委托，不是厂商关节指令。

上面的职责分区图先说明“内部有哪些部分”，调用图再说明“哪些部分发生联系”。图中的RobotNode是SystemApp外部的一台RobotApp公开边界；图里出现它，是为了显示交接点。

| 职责区 | 主要模块 | 输入 → 输出 |
| --- | --- | --- |
| 接受目标 | InteractionGateway、规划作业 | 用户请求 → 可查询plan_id及规划状态 |
| 提出与编译方案 | TeamPlanner、PlanningService、compile_plan | 目标/事实/技能 → 固定revision/hash的可审阅计划 |
| 查清执行条件 | CapabilityRegistry、SkillCatalog、ContextStore | 实例/能力/带源时间事实 → 编译及分派依据 |
| 推进任务 | TeamRuntime、RobotClients | 已确认TeamPlan → 明确机器人的Assignment |
| 接收与核对结果 | AssignmentCallbacks、ExecutionResults、TeamVerifier | 反馈/能力结果/目标事实 → 节点和任务验证报告 |
| 保存与呈现 | EvidenceStore、KnowledgeMemory、mission查询 | 证据/知识/任务状态 → 可回查记录及Web展示 |

### 跟着一次任务走完SystemApp

1. 操作员提出目标。规划作业调用配置的模型服务，返回待编译的提案。
2. 编译器按指定技能版本展开步骤，检查依赖与环，再核对每台机器人的服务端执行绑定。模型不能自行改掉模型身份或实例。
3. 人确认保存计划的revision/hash，PlanningService才提交执行；这将生成本次mission，计划本身与本次运行分开。
4. TeamRuntime检查节点依赖、资源与在线实例。满足条件的单机Assignment经RobotClients发给该RobotApp。
5. 回调把远端进度写回node_states/robot_runs；拿到执行结果后进入验证流程，而不是立即把整项任务染成成功。
6. ExecutionResults关联能力执行结果，TeamVerifier评价明确目标。任务视图再通过查询链回到Web。

这里的“规划”包含模型提案、受约束编译和运行中任务推进三个环节。因此不能把TeamPlanner一个类当成全部SystemApp，也不能把SystemApp直接等同论文S2。

依据：[TeamPlanner](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/runtime.py#L6-L65)；[SystemPlanJobs](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/jobs.py#L13-L920)；[PlanningService](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/proposals.py#L22-L1914)；[compile_plan](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/graph.py#L85-L131)；[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)；[compile_proposal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/proposal.py#L17-L56)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)。

<!-- claim:claim.impl.system.01 -->
## 模型提案、技能编译、运行分派

**源码观察**

TeamPlanner负责与配置的模型服务交互；PlanningService保存提案和预览；compile_plan将技能调用展开为经过验证的单机任务；TeamRuntime拥有mission执行和持久状态。把这四件事分开，才知道失败是在“没有想出计划”“计划不合法”“没有派出去”还是“设备没完成”。

来源：[TeamPlanner](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/runtime.py#L6-L65)；[SystemPlanJobs](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/jobs.py#L13-L920)；[PlanningService](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/lifecycle/proposals.py#L22-L1914)；[compile_plan](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/graph.py#L85-L131)；[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)。

<!-- claim:claim.impl.system.02 -->
## 任务图如何成立

**源码观察**

编译器解析PlanDraft，检查节点数量/标识/依赖和环，再通过SkillCatalog查指定版本。每个robot_id需要服务端execution_contexts，包括profile_bindings、description、public_interfaces和instance_id。能力合同版本与实例必须匹配。模型提案不能通过parameters覆盖服务端模型和执行身份。

来源：[compile_plan](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/graph.py#L85-L131)；[compile_proposal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_planner/domain/compilation/proposal.py#L17-L56)。

<!-- claim:claim.impl.system.03 -->
## 图是计划，mission是本次运行

**源码观察**

TeamRuntime.submit接收请求与TeamPlan，repository持久保存任务；分派依赖、资源和在线实例检查后经RobotClients.send发出Assignment。回调更新node_states、robot_runs和进度。执行结果进入验证回调，任务可能处于VERIFYING、NEEDS_ATTENTION或COMPLETED_UNVERIFIED。

来源：[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)。

<!-- claim:claim.impl.system.04 -->
## 命令作用域与取消

**工程解释**

系统控制可以影响mission或其中指定机器人的执行范围；单机步骤边界控制又通过ControlAssignment传递。它们不等于直接清除所有设备驱动。理解取消时，要继续看远端是否接受、能力是否终结、STOP是否确认、持物或交接责任是否仍在。

来源：[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)。

## 本章接口入口

- [准备和编译预览](interfaces.md#impl-system-prepare-plan) · `impl.system.prepare-plan`
- [CompilePlan](interfaces.md#impl-system-compile-plan) · `impl.system.compile-plan`
- [确认固定版本并执行](interfaces.md#impl-system-execute-plan) · `impl.system.execute-plan`
- [SubmitMission](interfaces.md#impl-system-submit-mission) · `impl.system.submit-mission`
- [GetMission](interfaces.md#impl-system-get-mission) · `impl.system.get-mission`
- [ControlMission](interfaces.md#impl-system-control-mission) · `impl.system.control-mission`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-02-system -->
## 新版如何扩展原主链

**源码观察 · 固定 main f08a69fee829**

SystemApp现在还组织可选RSI、语音任务桥和单机故障恢复，原规划→编译→分派→验证主干继续复用。RSI固定目标合同，改的是workpiece-processing Skill的说明和受约束transition_rules；候选通过原阶段编译与mission提交进入RobotApp。

动态修订仍使用control_id与expected_revision。特定直接做检测/出料的表达可规范化为跳过未启动工序；已完成放置、已启动设备和持物剩余责任仍按原合同检查。当前事实、长期知识、执行证据和候选版本仓要分别阅读。

依据截图：[factory_execution.py · execute_round](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/evolution_manager/lifecycle/factory_execution.py#L12-L72)。
