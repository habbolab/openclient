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
  parse(wrapper) {
    this._roomIndex = wrapper.readInteger();
    this._habboGroupId = wrapper.readInteger();
    this._status = wrapper.readInteger();
    this._habboGroupName = wrapper.readString();
    return true;
  }
};
