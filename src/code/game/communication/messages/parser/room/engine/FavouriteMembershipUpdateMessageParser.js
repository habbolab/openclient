var FavouriteMembershipUpdateMessageParser = class {
  static {
    __name(this, "FavouriteMembershipUpdateMessageParser");
  }
  _roomIndex = 0;
  _habboGroupId = 0;
  _status = 0;
  _habboGroupName = "";
  get roomIndex() {
    return this._roomIndex;
  }
  get habboGroupId() {
    return this._habboGroupId;
  }
  get status() {
    return this._status;
  }
  get habboGroupName() {
    return this._habboGroupName;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._roomIndex = e.readInteger();
    this._habboGroupId = e.readInteger();
    this._status = e.readInteger();
    this._habboGroupName = e.readString();
    return true;
  }
};
