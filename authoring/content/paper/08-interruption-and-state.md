# 中断与持续状态怎样影响任务

长任务中的上下文不会静止：人会改口，环境会变化，本体也会变化。保存状态和接受中断，是让下一次决定建立在当前条件上的办法。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.08-interruption-and-state.interrupt -->
## 思考和执行期间都要能够接收变化

**作者观点**　事件监测关注用户、本体和场景。S2在推理期间仍可能需要接收改口或新情况，Harness需要协调正在进行的工具调用。论文将持续响应与单次生成完答案再读输入区分开来，但没有规定必须使用哪个模型或通信协议。

依据：[持续响应](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px2.p1.1)；[实时事件监测](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.08-interruption-and-state.separate -->
## 通知任务变化与立即反应是两条路径

**作者观点**　改变任务含义的事件送给S2判断；需要及时响应的情况可由事件监测依预定义规则触发S0。与此同时，冲突动作仍需等待取消和本体状态被确认。这些职责不能简化成“用户说一句话后立即覆盖旧目标”。

依据：[实时事件监测](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p1.1)；[改口 取消与重新观察](https://arxiv.org/html/2611.18359v1#S2.SS2.p2.1)；[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.08-interruption-and-state.episode -->
## 任务和会话有不同范围

**作者观点**　论文用episode指一项任务，用session指连续使用的一段时期，一个session可包含多个episode。任务内需要记录对象身份、已完成步骤和尝试；跨任务与会话需要保存环境经验、用户偏好和本体信息，并能修订。

依据：[跨任务和会话状态](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.08-interruption-and-state.stale -->
## 过去发生过不等于现在仍成立

**作者观点**　世界状态是从观测重建的，物体可能在系统未注意时被移动。原文因此区分过去事件与当前状态，例如“曾经抓起”与“现在仍持有”。记忆需要记录来源和时间并允许失效；最新可见观测之外的推断与未知也要分别理解。

依据：[跨任务和会话状态](https://arxiv.org/html/2611.18359v1#S2.SS2.SSS0.Px3.p1.1)；[观测老化与部分可观测](https://arxiv.org/html/2611.18359v1#S3.SS4.SSS0.Px4.p1.1)。

<!-- claim:claim.paper.08-interruption-and-state.digital -->
## 哪些数字代理经验可以借用

**作者观点**　证据闭环、工具契约、显式上下文、把持久状态保存在窗口之外、执行与判断分工、可复用技能等组织原则可以迁移。物理世界却不提供同样容易读写的完整状态、自动效果校验、丰富数据和低成本重置，且增加时间、不可逆性和本体变化约束。

依据：[可迁移的组织原则](https://arxiv.org/html/2611.18359v1#S5.SS3)；[数字环境假设在物理世界的变化](https://arxiv.org/html/2611.18359v1#S5.SS2)。

<!-- claim:claim.paper.08-interruption-and-state.tour-change -->
## 访客改口的教学过程

**教学示例**　假设原计划离开展台，访客又说“先别走”。教学流程先表达新意图，解释当前调用处于什么阶段，协调取消并确认结果，再依据新观测决定继续讲解或停留。此处不假定一句停止指令已经使真实机器人停稳，也不指定当前项目的具体取消实现。

## 关联内容

架构对象：`paper.event-monitor`、`paper.s2.context`、`paper.s2.memory`、`paper.s2.planner`、`paper.s0`。

接口：`paper.interface.event-interrupt`、`paper.interface.protective-response`、`paper.interface.cancel-request`、`paper.interface.cancel-confirmation`、`paper.interface.memory-write`、`paper.interface.memory-retrieve`。

视图：`view.paper.overview`、`view.paper.agentic-loop`、`view.paper.contracts`。
