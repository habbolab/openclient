var RoomSessionUserDataUpdateEvent = class RoomSessionUserDataUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, addedUsers, openLandingPage = false, bubbles = false) {
    super(RoomSessionUserDataUpdateEvent.USER_DATA_UPDATED, roomSession, openLandingPage, bubbles);
    this._addedUsers = addedUsers;
  }
  static {
    __name(this, "RoomSessionUserDataUpdateEvent");
  }
  static USER_DATA_UPDATED = "rsudue_user_data_updated";
  get addedUsers() {
    return this._addedUsers;
  }
};
