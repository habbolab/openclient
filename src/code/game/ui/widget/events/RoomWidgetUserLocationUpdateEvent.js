var RoomWidgetUserLocationUpdateEvent = class RoomWidgetUserLocationUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomWidgetUserLocationUpdateEvent.USER_LOCATION_UPDATE, s, o);
    this.userId = t;
    this.rectangle = r;
    this.screenLocation = a;
  }
  static {
    __name(this, "RoomWidgetUserLocationUpdateEvent");
  }
  static USER_LOCATION_UPDATE = "RWULUE_USER_LOCATION_UPDATE";
};
