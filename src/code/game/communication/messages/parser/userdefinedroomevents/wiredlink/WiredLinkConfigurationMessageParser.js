var WiredLinkConfigurationMessageParser = class {
  static {
    __name(this, "WiredLinkConfigurationMessageParser");
  }
  _roomId = 0;
  _furniId = 0;
  _selectedNetworkId = null;
  _receiveLocal = false;
  _networks = null;
  flush() {
    this._roomId = 0;
    this._furniId = 0;
    this._selectedNetworkId = "0";
    this._receiveLocal = false;
    this._networks = [];
    return true;
  }
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._furniId = wrapper.readInteger();
    this._selectedNetworkId = wrapper.readString();
    this._receiveLocal = wrapper.readBoolean();
    this._networks = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._networks.push(new WiredLinkNetwork(wrapper));
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get furniId() {
    return this._furniId;
  }
  get selectedNetworkId() {
    return this._selectedNetworkId;
  }
  get receiveLocal() {
    return this._receiveLocal;
  }
  get networks() {
    return this._networks;
  }
};
