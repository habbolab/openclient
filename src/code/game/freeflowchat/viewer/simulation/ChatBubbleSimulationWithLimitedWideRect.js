var ChatBubbleSimulationWithLimitedWideRect = class ChatBubbleSimulationWithLimitedWideRect extends ChatBubbleSimulationEntity {
  static {
    __name(this, "ChatBubbleSimulationWithLimitedWideRect");
  }
  static WIDERECT_WIDTH = ChatBubbleWidth.THIN;
  _wideRectOffset;
  constructor(pooledChatBubble) {
    super(pooledChatBubble, false);
    this._collisionRect = new FlashRectangle();
    this._collisionRect.width = ChatBubbleSimulationWithLimitedWideRect.WIDERECT_WIDTH;
    this._collisionRect.height = this._visualRect.height / 2;
    this._wideRectOffset = -((ChatBubbleSimulationWithLimitedWideRect.WIDERECT_WIDTH - this._visualRect.width) / 2);
    this._collisionRect.x = this._visualRect.x + this._wideRectOffset;
    this._collisionRect.y = this._visualRect.y;
  }
  get x() {
    return this._x;
  }
  set x(e) {
    this._x = this._x + (e - this._x) * (1 - ChatBubbleSimulationEntity.X_SMOOTHING);
    this._visualRect.x = this._x;
    if (this._collisionRect != null) {
      this._collisionRect.x = this._visualRect.x + this._wideRectOffset;
    }
  }
  initializePosition(e, t) {
    let overlap = this._visualization?.overlap;
    this._x = e + (overlap?.x ?? 0);
    this._y = t + (overlap?.y ?? 0);
    this._visualRect.x = this._x;
    this._visualRect.y = this._y;
    if (this._collisionRect != null) {
      this._collisionRect.x = this._visualRect.x + this._wideRectOffset;
      this._collisionRect.y = this._visualRect.y;
    }
  }
  get wideRectOffset() {
    return this._wideRectOffset;
  }
  set wideRectOffset(wideRectOffset) {
    this._wideRectOffset = wideRectOffset;
  }
};
