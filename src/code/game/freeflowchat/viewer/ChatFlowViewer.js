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
  constructor(e, t) {
    this._rootDisplayObject = new FlashSprite();
    this._component = e;
    this._component.registerUpdateReceiver(this, 1);
    this._chatFlowStage = t;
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
  insertBubble(e, t) {
    e.roomPanOffsetX = this._lastRoomPanOffsetX;
    this._bubbles.push(e);
    this._rootDisplayObject?.addChild(e);
    e.warpTo(t.x, t.y);
    e.repositionPointer();
    this._viewerRoomId = e.roomId;
  }
  update(e) {
    this._runTime += e;
    let t = this._component?.getRoomCanvasScreenOffset(this._viewerRoomId) ?? null;
    if (t != null) {
      if (t.x !== this._lastRoomPanOffsetX && this._bubbles.length > 0)
        for (let r of this._bubbles) r.roomPanOffsetX = t.x;
      this._lastRoomPanOffsetX = t.x;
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
        let a = this._bubbles.indexOf(r);
        if (a >= 0) {
          this._bubbles.splice(a, 1);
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
