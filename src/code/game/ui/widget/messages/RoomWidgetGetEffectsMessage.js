var RoomWidgetGetEffectsMessage = class RoomWidgetGetEffectsMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetGetEffectsMessage");
  }
  static WIDGET_MESSAGE_GET_EFFECTS = "RWCM_MESSAGE_GET_EFFECTS";
  constructor() {
    super(RoomWidgetGetEffectsMessage.WIDGET_MESSAGE_GET_EFFECTS);
  }
};
