var RoomSessionFavouriteGroupUpdateEvent = class RoomSessionFavouriteGroupUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(RoomSessionFavouriteGroupUpdateEvent.FAVOURITE_GROUP_UPDATE, t, d, c);
    this._roomIndex = r;
    this._habboGroupId = a;
    this._status = s;
    this._habboGroupName = o;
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
