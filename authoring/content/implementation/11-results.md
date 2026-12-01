# 11 结果、证据、公共上下文与全局态势

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.11-results -->
## 把回执、反馈、结果、证据和判断串起来

**工程解释**　一个任务会产生多种“返回”。回执表示本层受理，反馈表示进行到哪一步，结果表示执行终态，证据记录发生了什么，验证报告回答明确目标是否满足。它们有关联，但不能互相替代。

| 信息 | 典型内容 | 下一步谁使用 |
| --- | --- | --- |
| ExecutionFeedback | 执行身份、当前step_id、phase、origin | AssignmentCallbacks更新进度 |
| ExecutionResult | status、outcome、reason、holding、remaining_responsibility | System检查身份与任务终态 |
| EvidencePacket / 能力结果 | 步骤关联、execution_id、带来源的事件与结果 | ExecutionResults关联并查询正确版本 |
| ContextFact | 有源时间、实例与有效性的当前事实 | 规划与目标谓词 |
| VerificationReport | SATISFIED / UNSATISFIED / UNKNOWN与依据 | TeamRuntime及Web任务视图 |

**教学示例**　机器人报告“到展示台的执行SUCCEEDED”后，系统仍需检查相应目标条件；若定位事实过期，不能把地图显示位置当作补证。如果抓取SUCCEEDED但remaining_responsibility=HOLD_OBJECT，表示执行结束但持物责任持续。该例解释合同，不是本轮真实运行。

固定源码中的TeamVerifier明确把“没有required目标”保留为UNKNOWN。下面是原函数的关键节选，展示验证并不是把Action的成功状态换个名字：

```python
required = [row.verdict for goal, row in zip(goals, evaluations) if goal.required]
verdict = ('UNSATISFIED' if 'UNSATISFIED' in required else
           'SATISFIED' if required and all(value == 'SATISFIED' for value in required) else 'UNKNOWN')
```

论文的验证职责与这里的运行Verifier部分对应；论文评价所用的独立验收条件是另一个层次，不能把同一模块自报成功当成独立系统验收。

依据：[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)；[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)；[src/robot_app/robot_app/ros_node.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/ros_node.py#L1-L383)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[SystemNode](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/ros_node.py#L18-L186)；[ExecutionResults](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/adapters/ros/verification_results.py#L10-L212)；[TeamVerifier](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_verifier/runtime.py#L6-L19)；[evaluate](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_verifier/domain/predicates.py#L6-L56)；[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[InteractionAPI](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/api.py#L10-L147)。

<!-- claim:claim.impl.results.01 -->
## 为什么Action成功还要验证

**源码观察**

AssignmentCallbacks先检查result.context，核对status/origin与outcome一致性，再更新节点。单节点SUCCEEDED通常进入VERIFYING；没有verify_completion时转COMPLETED_UNVERIFIED。多节点还会推进节点验证及任务级验证，不能简单把“所有请求已接受”当成功。

来源：[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)；[src/system_app/system_app/modules/team_runtime/runtime.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/runtime.py#L1-L355)。

<!-- claim:claim.impl.results.02 -->
## 能力证据怎样回到System

**源码观察**

RobotNode发布EvidencePacket，RobotClients把同robot_id证据交给SystemNode.record。ExecutionResults观察能力事件、查询对应版本的get_execution，核对execution_id、capability_id、robot/run/task/request/schema/contract身份，再保存verified_capability_result并评价节点和mission。

来源：[src/robot_app/robot_app/ros_node.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/ros_node.py#L1-L383)；[src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/clients.py#L1-L226)；[SystemNode](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/ros_node.py#L18-L186)；[ExecutionResults](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/adapters/ros/verification_results.py#L10-L212)。

<!-- claim:claim.impl.results.03 -->
## 谓词评价依赖明确证据范围

**源码观察**

TeamVerifier对required目标逐一调用evaluate，结果为SATISFIED、UNSATISFIED或UNKNOWN；无required目标不会自动满足。ExecutionResults的_snapshot按实现要求选取事实，例如建图结果对应的map字段。并非每个目标都已拥有独立相机或接触测量验收；具体predicate查看domain/predicates.py。

来源：[TeamVerifier](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_verifier/runtime.py#L6-L19)；[evaluate](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_verifier/domain/predicates.py#L6-L56)；[ExecutionResults](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/adapters/ros/verification_results.py#L10-L212)。

<!-- claim:claim.impl.results.04 -->
## 全局态势展示什么结论

**工程解释**

Web读取mission的图、状态和进度，读者需要同时看origin、reason、verification与remaining_responsibility。定位INVALID、任务SUCCEEDED但仍持物、COMPLETED_UNVERIFIED、显示为ARCHIVE都是有含义的结果，不能统一涂成“绿色完成”。本网站解释这些状态的含义，不改动机器人端显示或执行行为。

来源：[taskPlanning.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/taskPlanning.ts#L1-L474)；[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[InteractionAPI](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/api.py#L10-L147)；[src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/assignments.py#L1-L173)。

## 本章接口入口

- [EvidencePacket](interfaces.md#impl-evidence-packet) · `impl.evidence.packet`
- [目标谓词验证](interfaces.md#impl-system-goal-verification) · `impl.system.goal-verification`
- [GetRobotContext](interfaces.md#impl-context-robot-facts) · `impl.context.robot-facts`
- [全局态势快照读取](interfaces.md#impl-web-global-snapshot) · `impl.web.global-snapshot`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-11-results -->
## 任务失败、恢复成功和历史试验三种结论

**源码观察 · 固定 main f08a69fee829**

原任务失败保持原状态；fault_recovery_receipt单独记录恢复结果。ROBOT_FAULT_RECOVERED事件名同时可能承载成功和失败，需要读取status/recovered。

RSI历史V0/V1的目标与谓词可用于讲解，但其TASK_EXECUTION_ONLY_NOT_INDEPENDENT_VALIDATION限定必须保留。网页的软件检查、源码存在、装配路径、历史SIM回执与当前物理验收分开显示。

依据截图：[fault_recovery.py · _run](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/application/fault_recovery.py#L275-L442)。
