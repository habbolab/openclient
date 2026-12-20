var RoomWidgetUpdateEffectsUpdateEvent = class RoomWidgetUpdateEffectsUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(effects = null, r = false, a = false) {
    super(RoomWidgetUpdateEffectsUpdateEvent.UPDATE_EFFECTS, r, a);
    this.effects = effects;
  }
  static {
    __name(this, "RoomWidgetUpdateEffectsUpdateEvent");
  }
  static UPDATE_EFFECTS = "RWUEUE_UPDATE_EFFECTS";
};
