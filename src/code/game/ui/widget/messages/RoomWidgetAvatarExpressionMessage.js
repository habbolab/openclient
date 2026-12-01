var RoomWidgetAvatarExpressionMessage = class RoomWidgetAvatarExpressionMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetAvatarExpressionMessage");
  }
  static WIDGET_MESSAGE_AVATAR_EXPRESSION = "RWCM_MESSAGE_AVATAR_EXPRESSION";
  _animation;
  constructor(e) {
    super(RoomWidgetAvatarExpressionMessage.WIDGET_MESSAGE_AVATAR_EXPRESSION);
    this._animation = e;
  }
  get animation() {
    return this._animation;
  }
};
