# 三种执行路径怎样到达本体

论文没有要求所有任务都经过同一条固定调用路线。三条路径说明S2如何委托行为，不能据此把任何一条宣布为更高级的架构。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.04-execution-paths.layered -->
## 路径一 分层组织技能

**作者观点**　S2通过工具接口选择一个S1技能并提供目标。S1在委托范围内使用观测进行动作或规划，形成S0能够执行的控制目标。执行状态与观测向上返回，使S2判断结果和下一步。已有技能承接了部分动作决策负担，但S2仍承担目标层面的组织和结果判断。

依据：[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)；[S1可调用模块](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px2.p1.1)。

<!-- claim:claim.paper.04-execution-paths.direct -->
## 路径二 通过允许接口直接给S0目标

**作者观点**　S2可以绕过S1技能给S0发送允许的行动目标。这里“直接”描述调用层级，不表示把基础模型放进电机实时循环，也不表示可以跳过本体接口契约。S0仍独立执行本地控制；具体可发送的目标由允许的动作接口规定。

依据：[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)；[S0本体实时控制](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.04-execution-paths.code -->
## 路径三 生成程序承担S1职责

**作者观点**　S2可以生成程序，由解释器或运行时执行。程序在运行时承担S1职责，可能连续执行多项动作再回到S2决策。生成代码与运行代码是不同步骤，程序还需要使用实际可用的接口，并处理返回状态。

依据：[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)；[S1可调用模块](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px2.p1.1)。

<!-- claim:claim.paper.04-execution-paths.mixed -->
## 三条路径可以在同一任务内组合

**作者观点**　原文说明这些不是互斥架构。一项任务可以调用感知工具，使用技能移动，再通过允许的接口给出细粒度目标，或调用已生成程序。比较它们时要控制动作抽象、观察和执行条件，不能把技能接口、末端接口和关节接口简单排成容易到困难的一条线。

依据：[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)；[评价原则与Harness Card](https://arxiv.org/html/2611.18359v1#S4.SS2)。

<!-- claim:claim.paper.04-execution-paths.feedback -->
## 所有路径都需要返回可判断的信息

**工程解释**　向下调用只解释了动作如何开始。向上的状态、观测及证据决定上层是否能继续。一个技能把复杂细节封装起来，应让调用者更容易理解结果，而不是把所有结果压成一个缺少物理含义的布尔值。这里的接口拆分是教学整理，具体消息字段由实现另行定义。

依据：[三种执行路径](https://arxiv.org/html/2611.18359v1#S2.SS1.SSS0.Px4.p2.1)；[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)；[论文2.2 四个验证问题](https://arxiv.org/html/2611.18359v1#S2.I1.i5.p1.1)。

<!-- claim:claim.paper.04-execution-paths.tour-paths -->
## 同一导览动作的三种教学写法

**教学示例**　可以设想“介绍左侧展台”调用一个讲解技能；也可以由上层给允许的指向目标；还可以调用一个组合讲解、示意和等待确认的程序。这些仅用于区分委托粒度，不表示当前G1具备任意姿态、任意程序执行或已验证的组合技能。

## 关联内容

架构对象：`paper.s2.foundation-model`、`paper.s2.tool-interface`、`paper.s1`、`paper.s1.generated-program`、`paper.external-tool`、`paper.s0`、`paper.actor.body`。

接口：`paper.interface.invoke-capability`、`paper.interface.control-target`、`paper.interface.code-generation`、`paper.interface.external-tool-call`、`paper.interface.execution-feedback`。

视图：`view.paper.execution-paths`。
