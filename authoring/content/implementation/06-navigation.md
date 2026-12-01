# 06 导航如何规划、停止并交接

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.06-navigation -->
## 导航是一个到站并交接的闭环

**工程解释**　导航请求给的是目标与到位合同，导航模块负责把当前位姿和环境输入变成运动参考；实际执行仍经过本机控制链。

`NavigationGoalV2`把目标、到位规则、执行profile和地图引用放在一起。到位不仅是“离目标够近”：ArrivalRule还定义朝向误差、平移/角速度上限及稳定时间。因此地图上的点到了，机器人仍在动，也不能提前交给操作模块。

按输入→规划→执行→反馈→交接阅读：定位/显式场景输入供规划使用，规划器提出参考，ActionExecutor应用参考并读取测量，满足到位条件后再按本体合同处理锁和操作授权。某些本体的station_lock是这条交接链的一部分，不能为了让另一种本体通过而删掉原校验。

若任务卡住，应区分provider未绑定、输入无效、无可行路径、执行测量不满足到位、交接锁回执不成立。每一类都发生在不同边界，只有明确边界，System才能正确展示reason并判断下一步。

依据：[attach_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/assembly.py#L22-L241)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)；[NavigationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/runtime.py#L11-L243)；[SolverLifecycle](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/solver.py#L7-L241)；[planner.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/infrastructure/planners/planner.py#L1-L149)；[StationHandoff](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/station_handoff.py#L7-L51)；[station_handoff.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodiment_runtime/embodiment_runtime/station_handoff.py#L1-L83)；[request_joint_lock](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/locks.py#L4-L22)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)。

<!-- claim:claim.impl.navigation.01 -->
## 导航装配首先选择输入合同

**源码观察**

attach_navigation根据input_mode选择native_scene_facts、spatial_lidar_3d或常规terrain/planar输入。不同分支有不同依赖；例如native分支要求SIM、native_scene_facts及body.station_lock。不能把某个分支的前提删掉后称为同一装配，也不能把FACRI锁合同直接套给所有本体。

来源：[attach_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/assembly.py#L22-L241)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)。

<!-- claim:claim.impl.navigation.02 -->
## 规划器输出要经过执行器

**源码观察**

NavigationRuntime公开navigate_to/adjust_base/approach_target，explore在装配相应资源时才加入。provider检查本体、执行profile、输入和模型readiness；SolverLifecycle管理规划工作，底层controller把可执行参考交给既有executor。全局/局部规划和响应模型按配置建立，不是所有分支固定为同一种算法。

来源：[NavigationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/runtime.py#L11-L243)；[SolverLifecycle](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/solver.py#L7-L241)；[planner.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/infrastructure/planners/planner.py#L1-L149)。

<!-- claim:claim.impl.navigation.03 -->
## 到站、停车与锁确认不是同一个事件

**源码观察**

provider终态根据执行profile构造到位条件；有station_transition时必须DONE，必要时包含station_locked_hold或station_operation_authority。StationHandoff在导航已接受到站后检查零运动命令、租约和当前反馈，提交锁请求并等待匹配receipt。BodyGateway还核对导航owner和反馈epoch。

来源：[NavigationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/runtime.py#L11-L243)；[StationHandoff](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/station_handoff.py#L7-L51)；[station_handoff.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodiment_runtime/embodiment_runtime/station_handoff.py#L1-L83)；[request_joint_lock](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/body_gateway/application/locks.py#L4-L22)。

<!-- claim:claim.impl.navigation.04 -->
## 本轮能确认到哪里

**工程解释**

可以确认这些入口、参数校验和交接路径存在，也能指出配置需要哪些输入。没有运行provider、发送导航请求或做物理积分，因此不能确认三机导航已经绑定、定位精度足够或运动闭环通过。P8历史报告中的PROVIDER_NOT_BOUND状态也没有在本轮被消除。

来源：[attach_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/assembly.py#L22-L241)；[NavigationRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/runtime.py#L11-L243)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)。

## 本章接口入口

- [导航 provider 与规划器](interfaces.md#impl-provider-navigation) · `impl.provider.navigation`
- [到站与关节锁交接](interfaces.md#impl-navigation-station-handoff) · `impl.navigation.station-handoff`
- [运动参考与轨迹执行](interfaces.md#impl-motion-executor) · `impl.motion.executor`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-06-navigation -->
## 持物导航与局部动态避让

**源码观察 · 固定 main f08a69fee829**

持物任务延续需要已验证前驱，或明确TASK_SUPERSEDED交接、相同run、parent_execution_id与原租约；允许的后续能力限定在导航及放置。任务取消不代表物体已释放。

新版局部规划增加实时雷达动态障碍和采样避让相关逻辑。定位、静态地图、实时扫描与本体响应模型各有来源；不能以共同世界真值替代公开定位。station_lock仍要求原生确认及反馈应用时间。

依据截图：[continuation.py · continuation_allowed](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/local_task_runtime/application/holding/continuation.py#L4-L41)。
