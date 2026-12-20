var RoomWidgetUpdateEffectsUpdateEvent = class RoomWidgetUpdateEffectsUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(effects = null, bubbles = false, cancelable = false) {
    super(RoomWidgetUpdateEffectsUpdateEvent.UPDATE_EFFECTS, bubbles, cancelable);
    this.effects = effects;
  }
  static {
    __name(this, "RoomWidgetUpdateEffectsUpdateEvent");
  }
  static UPDATE_EFFECTS = "RWUEUE_UPDATE_EFFECTS";
};
