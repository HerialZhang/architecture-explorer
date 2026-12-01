# 09 G1、G2、M20怎样复用框架

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.09-hal-sal -->
## 三台机器人为何各有RobotApp，却能共用系统

**工程解释**　G1、G2、M20拥有不同身体、轴、传感器和运动策略，因此各自需要一个带明确实例身份的RobotApp执行环境。SystemApp面对共同任务/能力合同，RobotApp内部再按profile选择本体driver和provider。

| 共同保留 | 按本体变化 |
| --- | --- |
| Assignment、能力请求、结果/上下文合同 | 模型、命名轴、单位与控制模式 |
| LocalTaskRuntime、能力路由与执行责任 | 行走策略、执行器、设备传输 |
| 任务/实例/源时间身份及控制权边界 | 传感器、外参、标定、资源就绪条件 |

HAL是实物设备适配，SAL是仿真设备适配；它们都不能与“厂商官方SDK已接入”画等号。SDK若被某本体driver实际使用，属于该驱动内部实现；是否支持实机还要看明确资格。

本网站按用户方向讨论29轴G1本体，手部另算。固定main中默认G1模板指向带手配置，G2/M20默认模板为只读SAL；这是源码事实，不能为了统一叙述而改写为P8已采用无手主动配置。

依据：[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[build](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/agibot_g2/assembly.py#L7-L110)；[build](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/deeprobotics_m20/assembly.py#L12-L64)；[bootstrap.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/bootstrap.py#L1-L77)；[NamedSalTransport](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_transport.py#L4-L51)；[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/g1/sim.yaml#L1-L11)；[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/g2/sim.yaml#L1-L11)；[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/m20/sim.yaml#L1-L11)；[joints.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/joints.py#L1-L12)；[M20Locomotion](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/deeprobotics_m20/locomotion_policy.py#L12-L120)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)；[provider_model.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_model.py#L1-L94)。

<!-- claim:claim.impl.hal-sal.01 -->
## 共用骨架与本体差异在哪里

**源码观察**

registry显式允许unitree_g1、agibot_g2、deeprobotics_m20和facri driver。G2/M20装配都创建Robot、device、SensorAdapters、StateEstimation、MotionCoordinator、BodyGateway、ActionExecutor、CapabilityRouter和LocalTaskRuntime。差异在model/device/轴映射/策略/传感器及具体provider，留在HAL/SAL和领域装配边界。

来源：[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[build](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/agibot_g2/assembly.py#L7-L110)；[build](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/deeprobotics_m20/assembly.py#L12-L64)；[bootstrap.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/bootstrap.py#L1-L77)。

<!-- claim:claim.impl.hal-sal.02 -->
## HAL不能与SAL或厂商SDK混称

**源码观察**

G1配置把HAL映射到REAL、SAL映射到SIM；STRUCTURAL profile只用于检查。NamedSalTransport文档明确是ROS JointState SAL兼容传输，不是厂商HAL SDK；其中sequence/epoch是本地证据，并未塞进不存在的ROS Header字段。

来源：[bootstrap.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/bootstrap.py#L1-L77)；[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[NamedSalTransport](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_transport.py#L4-L51)。

<!-- claim:claim.impl.hal-sal.03 -->
## 三份默认SIM profile实际写了什么

**源码观察**

本次核对的configs/robots/g1/sim.yaml指向g1_revo2.yaml，modules为空；G2与M20的sim.yaml明确指向sal-readonly.yaml，modules同样为空。这是仓内设备入口模板，不能据此说P8当前采用它们，也不能把它们当作无手G1加三机完整导航配置。G1 JOINT_NAMES为12腿轴＋3腰轴＋14臂轴＝29本体轴；HAND_NAMES另外计算。

来源：[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/g1/sim.yaml#L1-L11)；[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/g2/sim.yaml#L1-L11)；[sim.yaml](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/configs/robots/m20/sim.yaml#L1-L11)；[joints.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/unitree_g1/joints.py#L1-L12)。

<!-- claim:claim.impl.hal-sal.04 -->
## M20策略实现和资源资格

**源码观察**

M20Locomotion读取policy.onnx并核对指定SHA，推理输入57维、输出16维，分别形成腿位置和轮速度参考。REAL策略明确不合格；identity中的deployment_qualified为False。源码有策略封装，不能证明P8已有指定权重，更不能以其他ONNX代替。

来源：[M20Locomotion](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/deeprobotics_m20/locomotion_policy.py#L12-L120)；[build](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/deeprobotics_m20/assembly.py#L12-L64)。

<!-- claim:claim.impl.hal-sal.05 -->
## 能力接口可复用，能力不能凭名字继承

**工程解释**

相同execute_capability调用外壳有利于System统一分派，但每项能力仍要满足该本体实际支持的轴、传感器、profile和provider。本网站同时呈现共同接口与本体限制；机器人实施仍须另行验证。

来源：[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)；[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[provider_model.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/manipulation_runtime/lifecycle/provider_model.py#L1-L94)。

## 本章接口入口

- [本体 profile 与 HAL/SAL 工厂](interfaces.md#impl-hal-backend) · `impl.hal.backend`
- [SAL 命名关节状态与命令](interfaces.md#impl-sal-joint-transport) · `impl.sal.joint-transport`
- [传感器和本体测量入口](interfaces.md#impl-sal-sensor-input) · `impl.sal.sensor-input`
- [SAL STOP 与确认](interfaces.md#impl-sal-stop) · `impl.sal.stop`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-09-hal-sal -->
## 复位序列与本体资格

**源码观察 · 固定 main f08a69fee829**

SAL在fault_reset_seq变化后重整旧序列和协议会话，保留命名关节、epoch和本体身份。FACRI的恢复实现仍属于其本体边界，不能因共用RobotApp就认定G1、G2、M20有相同能力。

29轴G1仍是实验室导览的教学本体设定；R4的RSI历史档案不是三机导览运行资格。新显示模型、软件合同和物理碰撞/控制验收各自记录。

依据截图：[BoundSal](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/bound_sal.py#L68-L117)；[fleet_sal.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/fleet_sal.py#L1-L164)；[NamedSalDevice](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/named_sal.py#L10-L295)；[sensor_binding.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/sensor_binding.py#L1-L109)。
