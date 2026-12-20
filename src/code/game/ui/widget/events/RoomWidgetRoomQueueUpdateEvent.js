var RoomWidgetRoomQueueUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, position, hasHabboClub, isActive, isClubQueue, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
    this.position = position;
    this.hasHabboClub = hasHabboClub;
    this.isActive = isActive;
    this.isClubQueue = isClubQueue;
  }
  static {
    __name(this, "RoomWidgetRoomQueueUpdateEvent");
  }
  static SPECTATOR_QUEUE_STATUS = "RWRQUE_SPECTATOR_QUEUE_STATUS";
  static VISITOR_QUEUE_STATUS = "RWRQUE_VISITOR_QUEUE_STATUS";
};
