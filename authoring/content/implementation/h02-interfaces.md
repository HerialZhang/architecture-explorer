<!-- claim:claim.impl.h02-interfaces -->
## 从图进入同一份接口合同

点击下方接口名称，可以在同一浮窗核对调用者、提供者、输入输出、状态、失败与源码截图；点线和正文使用同一个对象编号。Web代理路径与系统内部路径同时列出，不能当成两套执行器。

## 调度程序实际允许什么

`system.harness.v1`只有schema_version、task_order、gates、allow_reorder、max_duration_s等已定义字段。gate在指定任务前核对condition_key及max_age_s；受阻时只允许WAIT、DEFER、OBSERVE。观察任务和条件必须已经注册。它不接受任意Python执行，不自动变成多机编排。

## 三种控制需要分别读

| 操作 | 改变什么 | 还不能证明什么 |
| --- | --- | --- |
| PAUSE_DISPATCH | 暂停后续分派 | 当前机器人已物理停止 |
| RESUME_DISPATCH | 恢复符合条件的后续分派 | 原任务可不查状态直接重放 |
| CANCEL | 保存取消意图并向原任务转交控制 | 控制已受理不等于动作终止、持物责任消失 |

`control_id`用于原实现的控制回执识别；这些检查是源码原有合同，本轮没有增删。未终态批次重启后进入NEEDS_ATTENTION / RECONCILIATION_REQUIRED。[HarnessAPI.reconcile_harness](#object:impl.harness.reconcile)查询已有任务结果，身份和证据不足时保持待核对，不靠“重新执行一次”消除未知。

## 15条已有HTTP入口

预览只返回STATIC / admitted=False。批次提交才进入准入。jobs、versions、artifacts都是查询；analyses、candidates、validations是不同作业；adoptions和rollbacks改变采用版本，不回退物理世界。下面的列表是源码清单，本网站不会发送机器人执行请求。
