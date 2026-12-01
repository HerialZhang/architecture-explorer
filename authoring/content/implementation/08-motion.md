# 08 运控和控制权怎样衔接

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.08-motion -->
## 控制权解决谁能写，执行器解决怎样写

**工程解释**　导航和操作都可能产生运动参考，所以需要一套明确的本地写入与交接合同。MotionCoordinator管理owner/lease；ActionExecutor应用轨迹或运动参考；BodyGateway核对租约、状态与保护约束，再交给backend。

| 概念 | 作用 | 不代表什么 |
| --- | --- | --- |
| owner / lease | 当前谁有权发哪类命令 | 不是任务ID一正确就拥有电机 |
| MotionReference | 统一表达本地控制参考 | 不是模型/轴顺序都相同 |
| joint lock / station handoff | 本体要求的到站、锁与操作授权 | 不是所有本体同一锁策略 |
| STOP receipt | 后端停止请求的确认和范围 | 不是删掉软件owner就已停机 |
| remaining_responsibility | 调用结束后仍需承担的责任 | 不是失败可以一律忽略 |

从导航交给操作，要同时满足执行状态与控制权条件；退出时也需先排空写入者，完成STOP确认，再结束拥有的资源。这是当前源码已有的责任边界，本网站只解释其含义，不在机器人链增加额外包装或重试。

依据：[MotionCoordinator](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/motion_coordinator/runtime.py#L5-L81)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[BodyGateway](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/runtime.py#L4-L84)；[write.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/write.py#L1-L27)；[motion.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/motion.py#L1-L115)；[NamedSalControl](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_control.py#L7-L117)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)。

<!-- claim:claim.impl.motion.01 -->
## 为什么需要运动租约

**源码观察**

CapabilityRouter为非spatial/coordination能力申请MotionCoordinator租约；prepare/activate建立owner与lease。transfer必须沿同一lease，reserve限定子能力委托范围。已有持物或approach的续接还需匹配parent_execution_id或holding上下文。

来源：[MotionCoordinator](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/motion_coordinator/runtime.py#L5-L81)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)。

<!-- claim:claim.impl.motion.02 -->
## 公共参考怎样到本体

**源码观察**

ActionExecutor提交MotionReference或JointTrajectory。BodyGateway先check_lease，write路径再做ProtectionRuntime验证、模型底盘速度及操作阶段约束，最后调用backend.write。工具写入另核对owner_ref与manipulation能力。此处是控制边界，不需要每个上层任务了解厂商关节序列。

来源：[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[BodyGateway](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/runtime.py#L4-L84)；[write.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/write.py#L1-L27)；[motion.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/motion.py#L1-L115)。

<!-- claim:claim.impl.motion.03 -->
## 释放软件owner和停止设备分开

**源码观察**

MotionCoordinator.stop清除租约/owner状态。ActionExecutor.stop和BodyGateway.stop通向实际后端停止；NamedSalControl对SAL停止服务或同run的停止receipt做确认。关闭Robot先排空写入者，保留控制RPC直到本体STOP确认，再关闭控制executor。

来源：[MotionCoordinator](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/motion_coordinator/runtime.py#L5-L81)；[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[BodyGateway](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/runtime.py#L4-L84)；[NamedSalControl](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_control.py#L7-L117)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)。

<!-- claim:claim.impl.motion.04 -->
## 错误仍留在同一链中

**工程解释**

租约错误、反馈过期和STOP失败不能被解释为“自动恢复成功”。源码已有stop_pending、stop_error和remaining_responsibility来表达未完成责任；W04只把它们说明白，没有新增保护包装、重试、假provider或默认成功。

来源：[ActionExecutor](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/action_executor/runtime.py#L14-L433)；[src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/lifecycle/router.py#L1-L300)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)。

## 本章接口入口

- [运动控制权租约](interfaces.md#impl-motion-ownership) · `impl.motion.ownership`
- [运动参考与轨迹执行](interfaces.md#impl-motion-executor) · `impl.motion.executor`
- [本体命令准入](interfaces.md#impl-body-gateway) · `impl.body.gateway`
- [SAL STOP 与确认](interfaces.md#impl-sal-stop) · `impl.sal.stop`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-08-motion -->
## 故障静默、重锁和原控制边界

**源码观察 · 固定 main f08a69fee829**

QUIESCE先让原执行端安定，后续SIM复位和RELOCK再处理本体状态与定位回种。STOP确认、租约、执行结果和持物责任分别表示不同事实。

reset_robot_at_dock在SIM中直接恢复根位姿/速度并mj_forward，不是策略驱动的返航。网页会用故障专项图解释这一差别。

依据截图：[boundary_control.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/boundary_control.py#L1-L318)。
