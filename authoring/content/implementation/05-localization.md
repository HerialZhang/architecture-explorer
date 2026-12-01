# 05 传感器怎样形成可信定位

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.05-localization -->
## 先分清看见、定位和导航

**工程解释**　感知回答“观测里有什么”，定位回答“机器人在某张地图的哪里”，导航回答“怎样到达目标”。它们互相使用结果，但不是同一个算法，也不是看见画面就都成立。

定位链应按六处核对：设备连续提供雷达/IMU等输入 → SensorAdapters保留源时间与设备身份 → 标定/同时间TF把测量对到声明坐标系 → Lightning原生进程消费输入 → pose_tracker同时判断位姿与质量 → GetRobotContext发布有效spatial事实。

Lightning在这里是一份原生定位程序及其桥接链，不是网页渲染库。它的启动参数、地图、外参和算法输出都属于空间能力装配。输入样本早于进程启动、只有一帧输入、或只有加载地图日志，都不足以说明这个闭环已建立。

| 查到的现象 | 可以说明 | 还不能说明 |
| --- | --- | --- |
| 有相机/雷达预览 | 显示链拿到了某种输入 | 原生定位持续消费了同一输入 |
| 有Lightning PID、地图加载 | 进程启动及地图路径工作到该阶段 | 定位精度、时序、连续输出合格 |
| 有数值位姿 | 某个生产者给出估计 | 质量、来源、地图版本和新鲜度合格 |
| spatial事实有效 | 公共合同下这份事实可用 | 导航provider已经绑定或行走成功 |

依据：[SensorAdapters](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/sensor_adapters/runtime.py#L1-L120)；[attach_spatial](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/lifecycle/assembly.py#L132-L309)；[session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/lifecycle/session.py#L1-L273)；[LocalizationNode](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/infrastructure/processes/localization.py#L11-L120)；[SpatialRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/runtime.py#L19-L538)；[attach_lightning_bridge](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/infrastructure/ros/lightning.py#L25-L220)；[SpatialPoseTracker](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/domain/pose.py#L5-L71)；[RobotContextEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/robot_context_ros.py#L12-L76)；[RobotContextClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/context.py#L16-L108)；[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)；[handle_display](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/display_routes.py#L4-L16)；[DisplayPerceptionHarness](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/display_perception.py#L13-L254)；[DisplayClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/providers/display.py#L14-L50)；[DisplayEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/infrastructure/http/display.py#L11-L97)；[PerceptionRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/runtime.py#L10-L101)；[perception_requests.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/perception_requests.py#L1-L92)；[configure_module](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/module_startup.py#L47-L76)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)；[scene_facts.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/scene_facts.py#L1-L19)。

<!-- claim:claim.impl.localization.01 -->
## 从设备输入到领域观测

**源码观察**

SensorAdapters负责读取已绑定设备测量。spatial装配按输入维度和profile选Lightning 3D或显式二维路径；SAL激光入口解析雷达安装和IMU外参。传感器种类、外参和frame来自配置与模型，不是机器人名字决定。感知会话另有自己的设备绑定、请求身份和输入选择。

来源：[SensorAdapters](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/sensor_adapters/runtime.py#L1-L120)；[attach_spatial](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/lifecycle/assembly.py#L132-L309)；[session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/lifecycle/session.py#L1-L273)。

<!-- claim:claim.impl.localization.02 -->
## Lightning在这份代码中的身份

**源码观察**

LocalizationNode管理一个外部原生定位二进制。它先加载MapCatalog验证过的地图，核对binary/profile，生成本次profile.yaml，再Popen启动并检查退出情况。其位置在空间能力provider内部，不是SystemApp或网页渲染器。启动PID和加载地图不能证明原生算法消费了连续输入。

来源：[LocalizationNode](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/infrastructure/processes/localization.py#L11-L120)；[SpatialRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/runtime.py#L19-L538)。

<!-- claim:claim.impl.localization.03 -->
## 原生位姿如何变成本体位姿

**源码观察**

attach_lightning_bridge接收配置的Odometry、lightning/NavState与Imu，利用标定或同时间关节TF合成map→声明base。SpatialPoseTracker分别检查位姿和质量的新鲜度。地图版本变化或时钟回退会清理旧跟踪状态；quality不可信时pose_is_ok不能为真。

来源：[attach_lightning_bridge](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/infrastructure/ros/lightning.py#L25-L220)；[SpatialPoseTracker](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/domain/pose.py#L5-L71)。

<!-- claim:claim.impl.localization.04 -->
## 定位结果怎样进入公共上下文

**源码观察**

GetRobotContext的spatial分支要求spatial.pose_tracker存在，读取locate结果及pose_is_ok，保留源时间和地图版本；失败时输出INVALID并列入missing。RobotContextClient校验身份和时间后才更新ContextStore。原注释明确禁止用mock body的x代替真实定位。

来源：[RobotContextEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/robot_context_ros.py#L12-L76)；[RobotContextClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/ros/context.py#L16-L108)；[ContextStore](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/context_store/runtime.py#L9-L46)。

<!-- claim:claim.impl.localization.05 -->
## 感知请求走独立会话边界

**源码观察**

System的/display/perception代理交给配置的DisplayClient，再到Robot拥有的DisplayEndpoint：POST /perception/requests接收DetectRequest及CameraBinding，结果按call_id查询，取消走/perception/control。PerceptionRuntime把submit/offer/tick交给PerceptionSession；它不在CapabilityRouter的navigation/manipulation/spatial/coordination四类分支里。runtime.status中的inference_qualified=False也必须保留。

来源：[handle_display](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/interaction_gateway/display_routes.py#L4-L16)；[DisplayPerceptionHarness](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/lifecycle/display_perception.py#L13-L254)；[DisplayClient](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/team_runtime/infrastructure/providers/display.py#L14-L50)；[DisplayEndpoint](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/infrastructure/http/display.py#L11-L97)；[PerceptionRuntime](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/runtime.py#L10-L101)；[session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/perception_runtime/lifecycle/session.py#L1-L273)；[perception_requests.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/embodied_core/embodied_core/perception_requests.py#L1-L92)。

<!-- claim:claim.impl.localization.06 -->
## 仿真事实与感知算法是不同来源

**工程解释**

main允许SIM_NATIVE_SCENE_FACTS_V1和native_scene_facts路径，供显式仿真业务读取场景状态。它们可用于配置限定的仿真任务，但不能当作Lightning算法输出或真实相机检测。网站必须同时展示源类型与验证范围，不能只画一条“传感器→成功”的线。

来源：[configure_module](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/module_startup.py#L47-L76)；[attach_native_navigation](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/navigation_runtime/lifecycle/native_assembly.py#L36-L130)；[scene_facts.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/simulation/backend/src/embodied_sim/modules/device_bridge/scene_facts.py#L1-L19)。

## 本章接口入口

- [传感器和本体测量入口](interfaces.md#impl-sal-sensor-input) · `impl.sal.sensor-input`
- [空间能力 provider](interfaces.md#impl-provider-spatial) · `impl.provider.spatial`
- [启动 Lightning 原生定位](interfaces.md#impl-spatial-lightning-process) · `impl.spatial.lightning-process`
- [原生定位转换为本体 map 位姿](interfaces.md#impl-spatial-localization-output) · `impl.spatial.localization-output`
- [GetRobotContext](interfaces.md#impl-context-robot-facts) · `impl.context.robot-facts`
- [感知 HTTP 请求与查询](interfaces.md#impl-perception-http-request) · `impl.perception.http-request`
- [感知输入帧与会话](interfaces.md#impl-perception-frame-session) · `impl.perception.frame-session`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-05-localization -->
## 故障后的回种也需要看实际定位证据

**源码观察 · 固定 main f08a69fee829**

故障复位后会尝试home localization reseed。真实localizer分支会核对地图版本、有效位姿和home误差，但未配置spatial或localizer的部分分支也返回SUCCEEDED、pose为空。

因此应一起读reason、pose、method、map_version和输入来源。SIM重置写回根位姿不能冒充Lightning消费连续输入后的定位结果。

依据截图：[runtime.py · reseed_home_localization](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/modules/spatial_runtime/runtime.py#L300-L402)。
