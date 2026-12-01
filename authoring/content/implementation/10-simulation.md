# 10 共同世界、设备桥与显示

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.10-simulation -->
## 仿真世界、控制闭环和网页画面不是一回事

**工程解释**　共同MuJoCo世界拥有物理积分；各RobotApp拥有各自执行链；设备桥负责把命名轴和实例绑定到同一个世界；网页读取显示快照。它们可以共享一个任务会话，但职责不能合并。

例如G1和G2同时出现在画面中，只能先证明显示资源可见。要证明多机共同物理世界，还要核对实例绑定和原生积分；要证明导航闭环，还要核对各机器人的合法定位输入与控制反馈；要证明任务完成，还要走System验证。

地图/模型/贴图影响几何和视觉表达，精修模型不自动继承碰撞与控制资格。scene facts可用于明确允许的SIM业务，但它与定位估计、相机检测要标明不同来源。展示归档也有价值，只需如实说明它不是当前LIVE任务。

依据：[MuJoCoBackend](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/backend.py#L20-L359)；[FleetMuJoCoBackend](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/fleet_backend.py#L40-L413)；[BoundSal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/bound_sal.py#L68-L117)；[fleet_sal.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/fleet_sal.py#L1-L164)；[NamedSalDevice](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/named_sal.py#L10-L295)；[sensor_binding.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/sensor_binding.py#L1-L109)；[scene_facts.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/scene_facts.py#L1-L19)；[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)；[system_session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_session.py#L1-L54)。

<!-- claim:claim.impl.simulation.01 -->
## 物理世界和RobotApp是独立owner

**源码观察**

MuJoCoBackend/_integrate读取当前控制并调用原生step；FleetMuJoCoBackend扩展多实例世界。BoundSal及FleetSal位于设备桥，负责实例/命名轴/资源到世界的连接。不是每台RobotApp都各自运行一份物理世界，也不是Web页面拥有积分权。

来源：[MuJoCoBackend](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/backend.py#L20-L359)；[FleetMuJoCoBackend](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/fleet_backend.py#L40-L413)；[BoundSal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/bound_sal.py#L68-L117)；[fleet_sal.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/fleet_sal.py#L1-L164)。

<!-- claim:claim.impl.simulation.02 -->
## 桥接支持范围必须看实际分支

**源码观察**

BoundSal的driver allowlist只有facri和agibot_g2；G1/M20另有其桥接实现与本体配置。桥接核对model_identity、资源SHA、axis_units、运行epoch、namespace和writer，FleetSal汇聚instance_commands。不能因为三类本体文件存在就说一个同世界活动case已建成。

来源：[BoundSal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/bound_sal.py#L68-L117)；[fleet_sal.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/fleet_sal.py#L1-L164)；[NamedSalDevice](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/named_sal.py#L10-L295)。

<!-- claim:claim.impl.simulation.03 -->
## 传感仿真、场景事实和画面分开

**工程解释**

物理测量、传感器模型输出、显式scene facts以及显示Snapshot承担不同用途。显示可以复看归档，场景事实可以供限定SIM业务使用；只有对应算法实际消费了其输入并给出合格结果，才形成该算法的运行证据。

来源：[sensor_binding.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/sensor_binding.py#L1-L109)；[scene_facts.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/scene_facts.py#L1-L19)；[client.ts](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/web/src/data/client.ts#L1-L169)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)。

<!-- claim:claim.impl.simulation.04 -->
## 物理步骤如何验收

**源码观察**

_integrate在paused时拒绝推进；实际计数来自native.get_physics_step_count，可能有显式子步。部署侧prepare_slot和settle_session管理预算记录。W04未执行这些方法，物理新增步骤为0；截图、刷新次数和退出码均不替代积分或任务结果。

来源：[MuJoCoBackend](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/mujoco_world/backend.py#L20-L359)；[system_session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_session.py#L1-L54)。

## 本章接口入口

- [仿真设备绑定与命令汇聚](interfaces.md#impl-sim-body-binding) · `impl.sim.body-binding`
- [物理积分与计数](interfaces.md#impl-sim-world-step) · `impl.sim.world-step`
- [SAL 命名关节状态与命令](interfaces.md#impl-sal-joint-transport) · `impl.sal.joint-transport`
- [全局态势快照读取](interfaces.md#impl-web-global-snapshot) · `impl.web.global-snapshot`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-10-simulation -->
## 共同世界和Real2Sim产物的关系

**源码观察 · 固定 main f08a69fee829**

共同物理世界处理设备、库存、接触与故障复位队列。Real2Sim则有独立媒体建模和参考校准入口，产生场景、报告、快照与预演。

目前追踪范围内没有发现这些产物自动更新生产RobotApp provider的调用，所以不补画这条线。物理模型落稳、显示画面和任务目标验证也不是同一项证明。

依据截图：[service.py · launch_media_to_sim_job_async](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/agentic_real2sim/service.py#L403-L535)。
