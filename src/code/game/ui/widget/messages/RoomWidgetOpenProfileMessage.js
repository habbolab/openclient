var RoomWidgetOpenProfileMessage = class extends RoomWidgetMessage {
  static {
    __name(this, "RoomWidgetOpenProfileMessage");
  }
  static OPEN_USER_PROFILE = "RWOPEM_OPEN_USER_PROFILE";
  _userId;
  _trackingLocation;
  constructor(e, t, r) {
    super(e);
    this._userId = t;
    this._trackingLocation = r;
  }
  get userId() {
    return this._userId;
  }
  get trackingLocation() {
    return this._trackingLocation;
  }
};
