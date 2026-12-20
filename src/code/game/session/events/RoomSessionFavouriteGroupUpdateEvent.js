var RoomSessionFavouriteGroupUpdateEvent = class RoomSessionFavouriteGroupUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, roomIndex, habboGroupId, status, habboGroupName, openLandingPage = false, bubbles = false) {
    super(RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE, roomSession, openLandingPage, bubbles);
    this._roomIndex = roomIndex;
    this._habboGroupId = habboGroupId;
    this._status = status;
    this._habboGroupName = habboGroupName;
  }
  static {
    __name(this, "RoomSessionFavouriteGroupUpdateEvent");
  }
  static FAVOURITE_GROUP_UPDATE = "rsfgue_favourite_group_update";
  get roomIndex() {
    return this._roomIndex;
  }
  get habboGroupId() {
    return this._habboGroupId;
  }
  get habboGroupName() {
    return this._habboGroupName;
  }
  get status() {
    return this._status;
  }
};
