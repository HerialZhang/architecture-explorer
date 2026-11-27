# 执行契约与调用生命周期

接口合同要回答调用者为了正确使用能力必须知道什么。论文讨论的是这些信息的语义要求，没有规定统一ROS消息、网络地址或JSON字段。

本章依据 arXiv 2611.18359v1。作者观点、工程解释和教学示例分别标注。图中的概念接口编号由本网站命名，原文没有规定具体网络端点。

<!-- claim:claim.paper.06-contracts.four-contracts -->
## 四种契约分别保存什么

**作者观点**　观测快照描述观测时间、位置、参考系及当时的标定；能力契约描述输入、单位、前提、预期效果、资源、时间限制、取消行为和交接状态；调用记录把调用连到任务、子目标、尝试、输入和终态；证据包保存支撑判断的观测、控制器状态及验证输出。它们解释同一调用的不同侧面。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.06-contracts.lifecycle -->
## 从提出到提交进展的七个阶段

**作者观点**　原文给出的最小生命周期是提出、准入、分派、执行、确认终态、验证效果、提交进展。提出行动不代表已经获准，确认执行结束也不代表效果成立；只有支持目标结论的证据，才能支撑相应进展。拒绝、失败、取消和未知结果都应有明确分支。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.06-contracts.unknown -->
## 未知与超时不等于动作没有发生

**作者观点**　物理调用可能已经生效但结果尚未返回。原文因此区分未知状态：在再次尝试前，需要查询执行句柄并重新观察，避免重复一项实际上已经完成的动作。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.06-contracts.cancel -->
## 取消的三个阶段不是同一件事

**作者观点**　取消请求、接受取消、完成取消应分别理解。取消调用返回不说明机器人已经停止；在派发冲突动作之前，还要确认先前执行和本体处于合适状态。原文的改口示例通过取消、重新观察再重规划解释这一点。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)；[改口 取消与重新观察](https://arxiv.org/html/2611.18359v1#S2.SS2.p2.1)。

<!-- claim:claim.paper.06-contracts.handoff -->
## 交接需要说明留给下一技能的状态

**作者观点**　一个抓取可以成功，却把对象保持在不利于后续插入的姿态。契约因此需要入口和退出条件，或限制在后续技能支持的配置上交接。交接说明包括动作终态，也包括后续能力能否接续的状态语义。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)。

<!-- claim:claim.paper.06-contracts.schema-vs-meaning -->
## 网站怎样表达论文的接口信息

**工程解释**　本网站把这些语义整理为概念接口的上下游、输入输出含义、条件、生命周期和限制。对于原文没有规定的线协议、字段、单位数值和端点，保持“未规定”。可点击接口卡片帮助学习这些责任，不能被当成可复制发送给机器人的实际请求。

依据：[论文3.3 执行契约](https://arxiv.org/html/2611.18359v1#S3.SS3.SSS0.Px3.p1.1)；[按契约调用](https://arxiv.org/html/2611.18359v1#S2.I1.i3.p1.1)。

<!-- claim:claim.paper.06-contracts.tour-confirm -->
## 讲解完成和确认进入下一站

**教学示例**　假设讲解动作终止后还需要访客确认。教学上可以分别记录讲解执行结束、等待确认以及确认后更新进度；若没有收到确认，就不能把这个例子画成“已获得访客同意”。这里没有规定当前项目该使用哪些状态名或如何接入语音。

## 关联内容

架构对象：`paper.contract.observation`、`paper.contract.capability`、`paper.contract.invocation`、`paper.contract.evidence`、`paper.lifecycle.propose`、`paper.lifecycle.admit`、`paper.lifecycle.dispatch`、`paper.lifecycle.execute`、`paper.lifecycle.confirm`、`paper.lifecycle.verify`、`paper.lifecycle.commit`。

接口：`paper.interface.execution-admission`、`paper.interface.cancel-request`、`paper.interface.cancel-confirmation`、`paper.interface.verification-evidence`、`paper.interface.effect-verification`。

视图：`view.paper.contracts`。
