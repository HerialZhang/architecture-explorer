# 语音交互：听见、理解、执行、讲出和播完

本章先解释职责，再沿接口看输入、返回与状态。所有过程均为固定源码讲解，不触发运行。

<!-- claim:claim.impl.r03.15-interaction-1 -->
## 从声音到文字

**源码观察 · 固定 main f08a69fee829**

浏览器使用本地Silero VAD，把16kHz PCM16单声道音频交给transcribe。manual与wake分支不同；wake还有声纹、可选语音隔离、会话与一次性ticket，ticket绑定原文字和可信用户/会话。界面名字不是声音身份。

依据截图：[audio.py · transcribe](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/http/audio.py#L75-L140)；[operator_routes.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/operator_routes.py#L1-L280)。

<!-- claim:claim.impl.r03.15-interaction-2 -->
## 从文字到任务

**源码观察 · 固定 main f08a69fee829**

消息ack给出request_id/turn/session_id/trace_id，仅表示进入交互总线。意图节点可澄清和请求规划，SystemTaskNode在执行前重新核对READY、计划身份和revision/hash，然后调用原execute入口。已有任务的追加和侧路检测保留自己的状态。

依据截图：[task.py · _execute_request](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/workers/task.py#L683-L771)。

<!-- claim:claim.impl.r03.15-interaction-3 -->
## 从回应到播完

**源码观察 · 固定 main f08a69fee829**

TTS生成、语音传输、浏览器实际播放是三个阶段。speak_stream可用text或stream_id/start_seq，返回PCM或SSE音频/结束/取消/错误事件。只有await_web_playback等需要确认的路径才发送playback回执；不能把合成完成视为扬声器已经播完。

依据截图：[output.py · _web_speech](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/audio/output.py#L22-L28)。

<!-- claim:claim.impl.r03.15-interaction-4 -->
## 新版播报与中断

**源码观察 · 固定 main f08a69fee829**

broadcast已进入Web speech；常开监听本身不再把交互永久标busy，播报可在实际交互结束后出队。stream/turn/trace失效、模型取消、任务取消和监听释放是不同控制；断线读取SSE不能重放之前的任务POST。

依据截图：[app.py · stream](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/src/system_app/system_app/modules/interaction_runtime/infrastructure/http/app.py#L196-L209)；[operator_routes.py · (file)](https://github.com/gao377/agentic-embodied-system/blob/f08a69fee82977631da3e74e834739315a14a504/apps/collaboration_platform/src/embodied_hybrid/modules/presentation/operator_routes.py#L1-L280)。

## 接口阅读顺序

- [GET /api/operator/interaction/audio/params](interfaces.md#impl-interaction-http-params) · `impl.interaction.http.params`
- [POST /api/operator/interaction/audio/transcribe](interfaces.md#impl-interaction-http-transcribe) · `impl.interaction.http.transcribe`
- [POST /api/operator/interaction/audio/listener](interfaces.md#impl-interaction-http-listener) · `impl.interaction.http.listener`
- [POST /api/operator/interaction/audio/speak_stream](interfaces.md#impl-interaction-http-speak-stream) · `impl.interaction.http.speak-stream`
- [POST /api/operator/interaction/audio/speak](interfaces.md#impl-interaction-http-speak) · `impl.interaction.http.speak`
- [POST /api/operator/interaction/audio/playback](interfaces.md#impl-interaction-http-playback) · `impl.interaction.http.playback`
- [POST /api/operator/interaction/message](interfaces.md#impl-interaction-http-message) · `impl.interaction.http.message`
- [GET /api/operator/interaction/stream](interfaces.md#impl-interaction-http-events) · `impl.interaction.http.events`
- [POST /api/operator/interaction/tour/{operation}](interfaces.md#impl-interaction-http-tour-control) · `impl.interaction.http.tour-control`
- [唤醒与说话人会话](interfaces.md#impl-interaction-wake) · `impl.interaction.wake`
- [意图到原规划/执行接口](interfaces.md#impl-interaction-task-submit) · `impl.interaction.task-submit`
- [合成到Web播放交接](interfaces.md#impl-interaction-speech-output) · `impl.interaction.speech-output`

本章只说明源码及配置调用路径。实际装配、模型效果、当前物理执行及独立泛化未在本轮验证。
