# 12 服务如何启动、隔离和退出

代码快照：main `f08a69fee82977631da3e74e834739315a14a504`。本章是源码阅读与教学说明，不是P8运行报告。

<!-- claim:claim.impl.w09.12-deployment -->
## 启动配置决定装什么，退出记录说明谁已结束

**工程解释**　部署层把静态源码变成某一次明确运行：选定release/profile、模型资源和角色，绑定run/instance、网络与卷，启动归属清楚的进程或容器。RobotApp公开接口相同，不代表不同启动配置会装出相同能力。

学习生命周期按四阶段看：准备时核对身份和输入；启动时记录拥有的角色与依赖；运行时保留任务、测量和证据；退出时停止写入、确认本体STOP、清理自己拥有的资源并保存诊断。

System会话、机器人实例、共同仿真世界、模型/传感服务可能有不同owner和生命周期。不能因为关闭任务页面就顺手停掉独立模型或感知服务，也不能把“某进程已消失”写成所有角色正常退出。

网站已能本机阅读固定代码架构；这与P8当前装配情况是不同交付。本步没有启动这些入口、改变服务或新增物理步骤，后续机器人实施仍须另取当时的配置和运行证据。

依据：[main](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_entry.py#L122-L164)；[run_robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/startup.py#L101-L199)；[prepare_planning](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/assembly.py#L59-L114)；[RoleSession](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/factory_role_lifecycle.py#L466-L970)；[system_session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_session.py#L1-L54)；[system.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system.py#L1-L303)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)；[NamedSalControl](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_control.py#L7-L117)；[system_services.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_services.py#L1-L194)；[display.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/display.py#L1-L78)；[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)。

<!-- claim:claim.impl.deployment.01 -->
## 启动之前先固定哪一套配置

**源码观察**

system_entry解析当前release及peer模式；Robot侧resolve_startup检查profile与显式CLI选项冲突。System run_system通过ExitStack管理ROS、节点、规划服务、网关和executor的反向清理。启动文件的存在不是当前P8进程清单。

来源：[main](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_entry.py#L122-L164)；[run_robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/startup.py#L101-L199)；[prepare_planning](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/assembly.py#L59-L114)。

<!-- claim:claim.impl.deployment.02 -->
## 角色隔离、资源和物理预算

**源码观察**

RoleSession记录case、work、release、角色镜像、网络和卷；provision核对镜像身份、端口、subnet与私有环境，设置run标签并保存role-input。system_session登记预算slot并结算真实计数。当前仓库同时保留多种部署入口，不能把旧脚本的参数当成所有新模式的默认值。

来源：[RoleSession](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/factory_role_lifecycle.py#L466-L970)；[system_session.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_session.py#L1-L54)；[system.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system.py#L1-L303)。

<!-- claim:claim.impl.deployment.03 -->
## 关闭同样要证明归属和结果

**源码观察**

RoleSession.cleanup按已记录container ID、镜像与run/role标签处理资源，保留容器日志及cleanup_errors。最新main对已移除Docker资源采用显式缺失核对，其他清理错误进入REVIEW_REQUIRED。Robot.close保留STOP确认和未完成清理原因；不是“进程不在了就全部成功”。

来源：[RoleSession](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/factory_role_lifecycle.py#L466-L970)；[Robot](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/assembly.py#L7-L144)；[NamedSalControl](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/body_control/sal_control.py#L7-L117)。

<!-- claim:claim.impl.deployment.04 -->
## 部署脚本可能影响哪些服务

**源码观察**

RoleSession.provision在非check_only模式调用clear_previous_models，system_services按其代码定义的标签/进程处理模型服务。这是必须如实阅读的已有行为，本轮没有执行该入口，也没有启动或停止任何模型、传感或机器人服务。默认归档显示与物理LIVE必须区分。

来源：[RoleSession](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/factory_role_lifecycle.py#L466-L970)；[system_services.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/system_services.py#L1-L194)；[display.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/display.py#L1-L78)。

<!-- claim:claim.impl.deployment.05 -->
## 本步交接给后续工作的边界

**工程解释**

已完成的是固定main的软件职责、接口和配置路径讲解。P8的安装二进制、模型权重、当前进程和三机运行证据仍未核实；网站的论文对应记录解释这些源码职责，仍不代替P8运行报告。本轮不把源码审阅升级为物理或部署验收。

来源：[registry.py](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/backends/registry.py#L1-L61)；[RoleSession](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/deployment/factory_role_lifecycle.py#L466-L970)；[ProviderBinding](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/robot_app/robot_app/provider_binding.py#L20-L67)。

## 本章接口入口

- [部署启动、隔离和退出](interfaces.md#impl-deployment-lifecycle) · `impl.deployment.lifecycle`
- [SAL STOP 与确认](interfaces.md#impl-sal-stop) · `impl.sal.stop`

## 阅读边界

本章核对公开入口、主要委托链和配置条件；不声称枚举每个算法内部函数。源码存在、配置装配路径已阅读与实际运行验收分开记录。所有本轮接口runtime为not_run，P8为未核实。

<!-- claim:claim.impl.r03.delta-12-deployment -->
## 角色、进程、模型服务和整系统重置

**源码观察 · 固定 main f08a69fee829**

factory部署中的R1–R4、System、Simulation角色与源码模块不一一等同。System角色内的模型监督管理网关和worker生命周期；交互还有独立运行时与总线。Real2Sim可进程内调用service或代理指定上游，实际作业还可能启动容器。

整系统重置由交互挑战确认后写FACRI_SYSTEM_RESET_V1文件，部署层按当前run处理退出与重建；approved不等于新run已ready。语音等待存在超时继续的路径，不写成总是播完才重置。

依据截图：[intent.py · _commit_system_reset](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/workers/intent.py#L408-L459)。
