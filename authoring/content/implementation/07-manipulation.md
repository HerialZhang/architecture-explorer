# 07 操作、轨迹和持物责任

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.07-manipulation -->
## 操作意图、规划轨迹和实际效果分三层读

**工程解释**　“抓起对象”是操作意图；规划器输出的关节或末端轨迹是实现方案；测量、接触或持物状态才是执行后的信息。把三层分开，才能解释为什么轨迹算出来或已经发完仍可能失败。

一次类型化操作至少要明确对象、期望结果、末端、目标参考系及相关快照/持物上下文。V2描述基础操作目标；V3另有带时间的笛卡尔轨迹；V4有明确按钮意图；V5的协同目标属于另一个分支。这些不是把所有新字段塞到同一版消息里。

执行时还要核对当前模型和标定、场景、关节链及本体稳定状态。到位判断读取更新的关节测量并要求保持一定时间；碰撞、速度、力/接触等约束按原实现合同适用。发轨迹不等于到位，更不等于物体效果成立。

持物结果包含持续责任。抓取成功后可能仍要保持物体，展示后可能仍要维持展示，取消也未必允许张手。后继能力须明确消费holding_context_ref及父执行标识，不能把Action结束当成清空状态。

依据：[ManipulationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/runtime.py#L11-L276)；[joints.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/joints.py#L1-L12)；[provider_model.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_model.py#L1-L94)；[provider_readiness.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_readiness.py#L1-L76)；[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[execution.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/application/execution.py#L1-L247)；[motion.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/motion.py#L1-L115)；[write.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/write.py#L1-L27)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)。

<!-- claim:claim.impl.manipulation.01 -->
## 操作能力由真实资源装配

**源码观察**

ManipulationRuntime的能力清单取决于pick/display/place/approach/bilateral/button等构造资源；某些named_tool本体会移除command_hand。仅有RobotApp进程不表示这些资源全部存在。G1本体关节和手关节也分别定义。

来源：[ManipulationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/runtime.py#L11-L276)；[joints.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/joints.py#L1-L12)。

<!-- claim:claim.impl.manipulation.02 -->
## 模型、标定和场景需要一致

**源码观察**

model_dependencies核对driver提供的操作资格、device绑定、operation frame、关节链及planner模型/标定引用。readiness还检查native_full接口版本、规划场景服务、身体稳定性和测量导数。它们属于原实现要求；W04没有移除或替代这些约束。

来源：[provider_model.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_model.py#L1-L94)；[provider_readiness.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_readiness.py#L1-L76)。

<!-- claim:claim.impl.manipulation.03 -->
## 发完轨迹不能直接说到位

**源码观察**

ActionExecutor采样JointTrajectory为MotionReference，写入BodyGateway。参考末端发送后还读取更新的测量关节，按容差和持续时间判到位；源码另有显式compliance/contact判据。TRAJECTORY_ARRIVAL_TIMEOUT会保留具体关节误差和时间。

来源：[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[execution.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/application/execution.py#L1-L247)；[motion.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/motion.py#L1-L115)；[write.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/write.py#L1-L27)。

<!-- claim:claim.impl.manipulation.04 -->
## 操作成功、持物持续和取消

**工程解释**

抓取或展示可能返回成功，同时把HOLD_OBJECT/HOLD_DISPLAY责任交给后续会话；接近操作也可能等待HANDOFF。取消时有“停臂但保留手”的路径，避免把任务结束误读为可以释放物体。是否能用到该路径仍取决于本体手部反馈与provider装配，本轮未验证。

来源：[ManipulationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/runtime.py#L11-L276)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)。

## 本章接口入口

- [操作 provider 与模型规划](interfaces.md#impl-provider-manipulation) · `impl.provider.manipulation`
- [运动参考与轨迹执行](interfaces.md#impl-motion-executor) · `impl.motion.executor`
- [本体命令准入](interfaces.md#impl-body-gateway) · `impl.body.gateway`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-07-manipulation -->
## 操作结束不一定结束持物责任

**源码观察 · 固定 main f08a69fee829**

抓取成功后仍可能承担HOLD_OBJECT或HOLD_DISPLAY。后续导航或放置必须引用父执行与holding_context，沿用控制责任。动态替换任务、边界暂停或取消不能单独证明已放下物体。

故障处理会独立处理执行端与所属产线；原加工/操作失败和故障恢复回执分别保存，不把复位写成操作目标完成。

依据截图：[continuation.py · continuation_allowed](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/holding/continuation.py#L4-L41)。
