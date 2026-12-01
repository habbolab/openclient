var RoomWidgetRoomQueueUpdateEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(t, d, c);
    this.position = r;
    this.hasHabboClub = a;
    this.isActive = s;
    this.isClubQueue = o;
  }
  static {
    __name(this, "RoomWidgetRoomQueueUpdateEvent");
  }
  static SPECTATOR_QUEUE_STATUS = "RWRQUE_SPECTATOR_QUEUE_STATUS";
  static VISITOR_QUEUE_STATUS = "RWRQUE_VISITOR_QUEUE_STATUS";
};
