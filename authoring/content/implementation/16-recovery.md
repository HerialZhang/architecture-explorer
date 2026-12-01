# 故障与重置：恢复了什么，哪些结论仍然失败

本章先解释职责，再沿接口看输入、返回与状态。所有过程均为固定源码讲解，不触发运行。

<!-- claim:claim.impl.r03.16-recovery-1 -->
## 原任务失败后发生什么

**源码观察 · 固定 main f08a69fee829**

FaultRecoveryCoordinator记录原失败，等待执行安定，处理所属线设备，再通过原ControlAssignment静默、设备复位、重锁和定位回种。完成时记录独立fault_recovery_receipt与资源责任，不把原业务目标改成成功。

依据截图：[fault_recovery.py · _run](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/application/fault_recovery.py#L275-L442)。

<!-- claim:claim.impl.r03.16-recovery-2 -->
## SIM回dock不是机器人返航

**源码观察 · 固定 main f08a69fee829**

设备/fault-reset队列由物理owner处理；reset_robot_at_dock直接恢复根位姿/速度等状态并mj_forward。它是SIM原子复位，不是导航策略返航，也不证明实机跌倒恢复。

依据截图：[workstation_service.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/workstation_service.py#L1-L566)。

<!-- claim:claim.impl.r03.16-recovery-3 -->
## 定位回种要看什么

**源码观察 · 固定 main f08a69fee829**

真实localizer分支检查地图版本和有效位姿。未配置spatial/localizer的部分分支会返回SUCCEEDED且pose为空，页面保留reason/method/map/pose的区别。ROBOT_FAULT_RECOVERED事件也需读取status/recovered，名字本身不证明恢复成功。

依据截图：[runtime.py · reseed_home_localization](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/runtime.py#L300-L402)。

<!-- claim:claim.impl.r03.16-recovery-4 -->
## 三种重置不能混在一起

**源码观察 · 固定 main f08a69fee829**

清对话/任务：取消本会话任务、等回执、清交互和memory，不复位位置。单机故障SIM复位：只处理本机及所属线。整系统重置：原challenge确认后写FACRI_SYSTEM_RESET_V1，部署层按run清理并重建。approved与ready分开，语音等待存在超时继续。

依据截图：[intent.py · _commit_system_reset](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/workers/intent.py#L408-L459)。

## 接口阅读顺序

- [单机故障恢复编排](interfaces.md#impl-recovery-schedule) · `impl.recovery.schedule`
- [复用ControlAssignment的故障操作](interfaces.md#impl-recovery-robot-control) · `impl.recovery.robot-control`
- [设备SIM单机所属线复位](interfaces.md#impl-recovery-equipment-reset) · `impl.recovery.equipment-reset`
- [复位后的定位回种](interfaces.md#impl-recovery-reseed) · `impl.recovery.reseed`
- [对话与任务清理](interfaces.md#impl-reset-conversation) · `impl.reset.conversation`
- [整系统重置确认门槛](interfaces.md#impl-reset-challenge) · `impl.reset.challenge`
- [交互到部署的整系统重置文件](interfaces.md#impl-reset-request-file) · `impl.reset.request-file`

本章只说明源码及配置调用路径。实际装配、模型效果、当前物理执行及独立泛化未在本轮验证。
