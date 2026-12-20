var RoomWidgetUserDataUpdateEvent = class RoomWidgetUserDataUpdateEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetUserDataUpdateEvent");
  }
  static USER_DATA_UPDATED = "rwudue_user_data_updated";
  constructor(bubbles = false, cancelable = false) {
    super(RoomWidgetUserDataUpdateEvent.USER_DATA_UPDATED, bubbles, cancelable);
  }
};
