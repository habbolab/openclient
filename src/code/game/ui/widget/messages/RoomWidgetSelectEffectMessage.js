var RoomWidgetSelectEffectMessage = class extends RoomWidgetMessage {
  constructor(t, effectType = -1) {
    super(t);
    this.effectType = effectType;
  }
  static {
    __name(this, "RoomWidgetSelectEffectMessage");
  }
  static WIDGET_MESSAGE_SELECT_EFFECT = "RWCM_MESSAGE_SELECT_EFFECT";
  static WIDGET_MESSAGE_UNSELECT_ALL_EFFECTS = "RWCM_MESSAGE_UNSELECT_ALL_EFFECTS";
  static WIDGET_MESSAGE_UNSELECT_EFFECT = "RWCM_MESSAGE_UNSELECT_EFFECT";
};
