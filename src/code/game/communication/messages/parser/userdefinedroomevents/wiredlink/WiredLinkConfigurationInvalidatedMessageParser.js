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
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._furniId = wrapper.readInteger();
    this._deletedNetworkId = wrapper.readString();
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
