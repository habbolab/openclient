var RoomWidgetRentableBotForceOpenContextMenuEvent = class RoomWidgetRentableBotForceOpenContextMenuEvent extends RoomWidgetUpdateEvent {
  constructor(t) {
    super(RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN);
    this.botId = t;
  }
  static {
    __name(this, "RoomWidgetRentableBotForceOpenContextMenuEvent");
  }
  static OPEN = "RWRBFOCME_OPEN";
};
