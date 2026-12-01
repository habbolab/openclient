var RoomWidgetShowOwnRoomsMessage = class RoomWidgetShowOwnRoomsMessage extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetShowOwnRoomsMessage");
  }
  static SHOW_OWN_ROOMS = "RWSORM_SHOW_OWN_ROOMS";
  constructor() {
    super(RoomWidgetShowOwnRoomsMessage.SHOW_OWN_ROOMS);
  }
};
