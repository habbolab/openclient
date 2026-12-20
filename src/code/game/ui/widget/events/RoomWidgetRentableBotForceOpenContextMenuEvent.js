var RoomWidgetRentableBotForceOpenContextMenuEvent = class RoomWidgetRentableBotForceOpenContextMenuEvent extends RoomWidgetUpdateEvent {
  constructor(botId) {
    super(RoomWidgetRentableBotForceOpenContextMenuEvent.OPEN);
    this.botId = botId;
  }
  static {
    __name(this, "RoomWidgetRentableBotForceOpenContextMenuEvent");
  }
  static OPEN = "RWRBFOCME_OPEN";
};
