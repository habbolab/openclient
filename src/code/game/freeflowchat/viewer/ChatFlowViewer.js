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
    for (let e of this._bubbles) {
      e.parent?.removeChild(e);
      e.dispose();
    }
    this._bubbles.length = 0;
    this._toRemove.length = 0;
    this._chatFlowStage = null;
    this._rootDisplayObject = null;
  }
  get disposed() {
    return this._rootDisplayObject == null && this._component == null;
  }
  insertBubble(pooledChatBubble, t) {
    pooledChatBubble.roomPanOffsetX = this._lastRoomPanOffsetX;
    this._bubbles.push(pooledChatBubble);
    this._rootDisplayObject?.addChild(pooledChatBubble);
    pooledChatBubble.warpTo(t.x, t.y);
    pooledChatBubble.repositionPointer();
    this._viewerRoomId = pooledChatBubble.roomId;
  }
  update(e) {
    this._runTime += e;
    let roomCanvasScreenOffset = this._component?.getRoomCanvasScreenOffset(this._viewerRoomId) ?? null;
    if (roomCanvasScreenOffset != null) {
      if (roomCanvasScreenOffset.x !== this._lastRoomPanOffsetX && this._bubbles.length > 0)
        for (let r of this._bubbles) r.roomPanOffsetX = roomCanvasScreenOffset.x;
      this._lastRoomPanOffsetX = roomCanvasScreenOffset.x;
    }
    for (let r of this._bubbles) {
      r.update(e);
      if (r.readyToRecycle) {
        this._toRemove.push(r);
      }
    }
    if (this._toRemove.length > 0) {
      for (let r of this._toRemove) {
        this._rootDisplayObject?.removeChild(r);
        let index = this._bubbles.indexOf(r);
        if (index >= 0) {
          this._bubbles.splice(index, 1);
        }
        r.unregister();
        this._component?.recycleChatBubble(r);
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
  resize(e, t) {
    this._chatFlowStage?.resize(e, t);
  }
};
