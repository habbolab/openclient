var FlatInfoMessageParser = class {
  static {
    __name(this, "FlatInfoMessageParser");
  }
  _flatInfo = null;
  parse(e) {
    this._flatInfo = new RoomSettingsFlatInfo();
    this._flatInfo.allowFurniMoving = e.readInteger() === 1;
    this._flatInfo.doorMode = e.readInteger();
    this._flatInfo.id = e.readInteger();
    this._flatInfo.ownerName = e.readString();
    this._flatInfo.type = e.readString();
    this._flatInfo.name = e.readString();
    this._flatInfo.description = e.readString();
    this._flatInfo.showOwnerName = e.readInteger() === 1;
    this._flatInfo.allowTrading = e.readInteger() === 1;
    this._flatInfo.categoryAlertKey = e.readInteger() === 1;
    return true;
  }
  flush() {
    this._flatInfo = null;
    return true;
  }
  get flatInfo() {
    return this._flatInfo;
  }
};
