var RoomWidgetAvatarExpressionMessage = class RoomWidgetAvatarExpressionMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetAvatarExpressionMessage");
  }
  static WIDGET_MESSAGE_AVATAR_EXPRESSION = "RWCM_MESSAGE_AVATAR_EXPRESSION";
  _animation;
  constructor(animation) {
    super(RoomWidgetAvatarExpressionMessage.WIDGET_MESSAGE_AVATAR_EXPRESSION);
    this._animation = animation;
  }
  get animation() {
    return this._animation;
  }
};
