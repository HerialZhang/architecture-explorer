<!-- claim:claim.impl.h02-roles -->
## 先用一句话建立整体

SystemApp组织“整件事情怎样完成”；RobotApp负责“这一台机器人怎样兑现交给它的任务”。二者通过公开任务、能力、状态和结果接口合作。Harness是贯穿这些模块的任务组织职责，不必再造一个总控进程。

下表是对固定f08实现的工程解释，供我们讨论职责边界；不是已经批准的新分工。

| 问题 | SystemApp已有承载 | RobotApp已有承载 | 跨边界传什么 |
| --- | --- | --- | --- |
| 要做什么、谁先做 | 用户意图、PlanningContext、TeamPlanner、计划编译 | 接收分给本机的Assignment | 确认后的任务、机器人身份、revision与目标 |
| 哪些机器人能做 | 能力目录、公共上下文、任务依赖与资源安排 | 注册本机能力，装配对应provider | 能力合同、可用性、当前事实 |
| 一台机器如何完成 | 跟踪任务，不代替单机控制循环 | LocalTaskRuntime组织定位、导航、操作、运控 | 接受/拒绝、进度、终态、证据、剩余责任 |
| 谁控制身体 | 不直接替代本体控制租约 | 领域运行时经MotionCoordinator、HAL/SAL交接 | 原有控制权与本体合同，不能绕过 |
| 什么时候算成功 | ExecutionResults、TeamVerifier核对目标 | 报告能力结果及本体状态 | 执行结束与目标满足是不同事实 |
| 中途改口/故障 | 修订、取消、恢复协调与任务状态记录 | 按当前执行和本体条件回应控制 | 控制受理、执行终态与持续责任分别回传 |

## 为什么不是“S2 = SystemApp”

论文S2同时包含模型与组织模型行动的Harness职责；这些职责在本仓分布于多个模块。RobotApp也参与局部任务组织和执行反馈，而不只是电机驱动。SystemApp与RobotApp是工程装配边界，S2/S1/S0是职责抽象，两种分法不能一一替换。

## 同一个Harness词，四种范围

广义任务组织贯穿系统。[HarnessService](#object:impl.harness.service)是具体有限调度服务。DisplayPerceptionHarness只处理独立REAL / DISPLAY_ONLY显示感知请求，不能充当SIM定位。改进外环则分析已有记录、形成后续候选，不负责把每一条机器人动作实时闭环。

## 第一轮讨论入口

先核对“全场任务归SystemApp，单机兑现归RobotApp”是否符合实际需求，再讨论任务状态和完成判定由谁写入。现在没有把任何职责迁走，也没有批准重构。
