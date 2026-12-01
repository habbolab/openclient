var RoomSessionUserDataUpdateEvent = class RoomSessionUserDataUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a = false, s = false) {
    super(RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, t, a, s);
    this._addedUsers = r;
  }
  static {
    __name(this, "RoomSessionUserDataUpdateEvent");
  }
  static USER_DATA_UPDATED = "rsudue_user_data_updated";
  get addedUsers() {
    return this._addedUsers;
  }
};
