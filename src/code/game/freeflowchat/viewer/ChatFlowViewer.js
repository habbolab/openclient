var ChatFlowViewer = class ChatFlowViewer {
  static {
    __name(this, "ChatFlowViewer");
  }
  static DEFAULT_VIEW_BOTTOM = 230;
  _component;
  _chatFlowStage;
  _rootDisplayObject;
  _viewerRoomId = 0;
  _lastRoomPanOffsetX = 0;
  _runTime = 0;
  _viewBottomStageRatio = 0.25;
  _bubbles = [];
  _toRemove = [];
  constructor(component, chatFlowStage) {
    this._rootDisplayObject = new FlashSprite();
    this._component = component;
    this._component.registerUpdateReceiver(this, 1);
    this._chatFlowStage = chatFlowStage;
  }
  dispose() {
    if (this._component != null) {
      this._component.removeUpdateReceiver(this);
      this._component = null;
    }
    for (let bubble of this._bubbles) {
      bubble.parent?.removeChild(bubble);
      bubble.dispose();
    }
    this._bubbles.length = 0;
    this._toRemove.length = 0;
    this._chatFlowStage = null;
    this._rootDisplayObject = null;
  }
  get disposed() {
    return this._rootDisplayObject == null && this._component == null;
  }
  insertBubble(pooledChatBubble, position) {
    pooledChatBubble.roomPanOffsetX = this._lastRoomPanOffsetX;
    this._bubbles.push(pooledChatBubble);
    this._rootDisplayObject?.addChild(pooledChatBubble);
    pooledChatBubble.warpTo(position.x, position.y);
    pooledChatBubble.repositionPointer();
    this._viewerRoomId = pooledChatBubble.roomId;
  }
  update(deltaTime) {
    this._runTime += deltaTime;
    let roomCanvasScreenOffset = this._component?.getRoomCanvasScreenOffset(this._viewerRoomId) ?? null;
    if (roomCanvasScreenOffset != null) {
      if (roomCanvasScreenOffset.x !== this._lastRoomPanOffsetX && this._bubbles.length > 0)
        for (let bubble of this._bubbles) bubble.roomPanOffsetX = roomCanvasScreenOffset.x;
      this._lastRoomPanOffsetX = roomCanvasScreenOffset.x;
    }
    for (let bubble of this._bubbles) {
      bubble.update(deltaTime);
      if (bubble.readyToRecycle) {
        this._toRemove.push(bubble);
      }
    }
    if (this._toRemove.length > 0) {
      for (let bubble of this._toRemove) {
        this._rootDisplayObject?.removeChild(bubble);
        let index = this._bubbles.indexOf(bubble);
        if (index >= 0) {
          this._bubbles.splice(index, 1);
        }
        bubble.unregister();
        this._component?.recycleChatBubble(bubble);
      }
      this._toRemove = [];
    }
  }
  get rootDisplayObject() {
    return this._rootDisplayObject;
  }
  get viewBottom() {
    return this._rootDisplayObject?.stage == null
      ? ChatFlowViewer.DEFAULT_VIEW_BOTTOM
      : this._rootDisplayObject.stage.stageHeight * this._viewBottomStageRatio;
  }
  resize(width, height) {
    this._chatFlowStage?.resize(width, height);
  }
};
