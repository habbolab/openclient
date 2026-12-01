var RoomObjectAvatarFlatControlUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t) {
    super();
    this._rawData = t;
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
