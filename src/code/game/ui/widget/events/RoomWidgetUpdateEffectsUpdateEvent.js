var RoomWidgetUpdateEffectsUpdateEvent = class RoomWidgetUpdateEffectsUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t = null, r = false, a = false) {
    super(RoomWidgetUpdateEffectsUpdateEvent.UPDATE_EFFECTS, r, a);
    this.effects = t;
  }
  static {
    __name(this, "RoomWidgetUpdateEffectsUpdateEvent");
  }
  static UPDATE_EFFECTS = "RWUEUE_UPDATE_EFFECTS";
};
