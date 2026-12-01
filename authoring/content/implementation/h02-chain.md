<!-- claim:claim.impl.h02-chain -->
## 普通任务主链

用户通过Web或语音文本表达目标；交互入口把意图交给原规划服务。[PlanningContext](#object:impl.harness.context)组合当前事实、可用能力、已有执行和知识。TeamPlanner给出提议，PlanningService编译、形成需要确认的版本，再向TeamRuntime提交。

TeamRuntime维护依赖、资源与任务状态，经公开Assignment把任务交给对应RobotApp。RobotApp的LocalTaskRuntime调用领域能力，HAL/SAL负责本体适配。执行反馈经过结果适配与目标验证回到任务状态和全局态势。

| 阶段 | 输入 | 输出 | 不能误读为 |
| --- | --- | --- | --- |
| 规划 | 目标与有来源的上下文 | 候选计划 | 已执行 |
| 编译/确认 | 提议、能力合同、确认版本 | 可分派任务图 | 模型可以直接控制电机 |
| 分派 | 图、依赖、资源 | Assignment受理与mission记录 | 受理即完成 |
| 单机执行 | 本机任务、运行事实、控制权 | 进度/终态/证据/持续责任 | 取消即松手或立即停车 |
| 目标验证 | 目标谓词与相应证据 | SATISFIED / UNSATISFIED / UNKNOWN | 每次完成自动再调用模型 |

## 专门调度是复用主链的一条入口

Web `/api/rsi/...`经过System `/rsi/...`进入HarnessService，可信场景、版本和当前事实通过检查后进入HarnessAPI。调度器仍调用原TeamRuntime.submit。它没有自己的机器人私有执行器，也不会通过网页GET推进仿真。

有限`system.harness.v1`要求同一robot_id，**这个限制不代表TeamRuntime只能控制一台机器人**。实验室G1/G2/M20的整体任务不能直接塞进该单机程序而删除检查；应先讨论全场编排与单机调度边界。
