var FlatInfoMessageParser = class {
  static {
    __name(this, "FlatInfoMessageParser");
  }
  _flatInfo = null;
  parse(wrapper) {
    this._flatInfo = new RoomSettingsFlatInfo();
    this._flatInfo.allowFurniMoving = wrapper.readInteger() === 1;
    this._flatInfo.doorMode = wrapper.readInteger();
    this._flatInfo.id = wrapper.readInteger();
    this._flatInfo.ownerName = wrapper.readString();
    this._flatInfo.type = wrapper.readString();
    this._flatInfo.name = wrapper.readString();
    this._flatInfo.description = wrapper.readString();
    this._flatInfo.showOwnerName = wrapper.readInteger() === 1;
    this._flatInfo.allowTrading = wrapper.readInteger() === 1;
    this._flatInfo.categoryAlertKey = wrapper.readInteger() === 1;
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
