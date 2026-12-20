var RoomWidgetOpenProfileMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetOpenProfileMessage");
  }
  static OPEN_USER_PROFILE = "RWOPEM_OPEN_USER_PROFILE";
  _userId;
  _trackingLocation;
  constructor(type, userId, trackingLocation) {
    super(type);
    this._userId = userId;
    this._trackingLocation = trackingLocation;
  }
  get userId() {
    return this._userId;
  }
  get trackingLocation() {
    return this._trackingLocation;
  }
};
