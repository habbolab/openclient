var RoomObjectAvatarFlatControlUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(rawData) {
    super();
    this._rawData = rawData;
  }
  static {
    __name(this, "RoomObjectAvatarFlatControlUpdateMessage");
  }
  _isAdmin = false;
  get isAdmin() {
    return this._isAdmin;
  }
  get rawData() {
    return this._rawData;
  }
};
