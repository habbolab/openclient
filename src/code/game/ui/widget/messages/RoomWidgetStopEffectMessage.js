var RoomWidgetStopEffectMessage = class RoomWidgetStopEffectMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetStopEffectMessage");
  }
  static WIDGET_MESSAGE_STOP_EFFECT = "RWGOI_MESSAGE_STOP_EFFECT";
  constructor() {
    super(RoomWidgetStopEffectMessage.WIDGET_MESSAGE_STOP_EFFECT);
  }
};
