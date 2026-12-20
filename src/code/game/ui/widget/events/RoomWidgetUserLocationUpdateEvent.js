var RoomWidgetUserLocationUpdateEvent = class RoomWidgetUserLocationUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(userId, rectangle, screenLocation, bubbles = false, cancelable = false) {
    super(RoomWidgetUserLocationUpdateEvent.USER_LOCATION_UPDATE, bubbles, cancelable);
    this.userId = userId;
    this.rectangle = rectangle;
    this.screenLocation = screenLocation;
  }
  static {
    __name(this, "RoomWidgetUserLocationUpdateEvent");
  }
  static USER_LOCATION_UPDATE = "RWULUE_USER_LOCATION_UPDATE";
};
