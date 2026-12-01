var RoomWidgetUserDataUpdateEvent = class RoomWidgetUserDataUpdateEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetUserDataUpdateEvent");
  }
  static USER_DATA_UPDATED = "rwudue_user_data_updated";
  constructor(e = false, t = false) {
    super(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, e, t);
  }
};
