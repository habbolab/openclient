var RoomWidgetRoomQueueMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetRoomQueueMessage");
  }
  static CHANGE_TO_SPECTATOR_QUEUE = "RWRQM_CHANGE_TO_SPECTATOR_QUEUE";
  static CHANGE_TO_VISITOR_QUEUE = "RWRQM_CHANGE_TO_VISITOR_QUEUE";
  static EXIT_QUEUE = "RWRQM_EXIT_QUEUE";
  static CLUB_LINK = "RWRQM_CLUB_LINK";
  constructor(type) {
    super(type);
  }
};
