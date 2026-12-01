var WiredLinkConfigurationInvalidatedMessageParser = class {
  static {
    __name(this, "WiredLinkConfigurationInvalidatedMessageParser");
  }
  _roomId = 0;
  _furniId = 0;
  _deletedNetworkId = null;
  flush() {
    this._roomId = 0;
    this._furniId = 0;
    this._deletedNetworkId = "0";
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._furniId = e.readInteger();
    this._deletedNetworkId = e.readString();
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get furniId() {
    return this._furniId;
  }
  get deletedNetworkId() {
    return this._deletedNetworkId;
  }
};
