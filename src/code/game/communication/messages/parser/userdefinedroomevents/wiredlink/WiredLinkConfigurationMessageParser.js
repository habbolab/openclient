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
  parse(e) {
    this._roomId = e.readInteger();
    this._furniId = e.readInteger();
    this._selectedNetworkId = e.readString();
    this._receiveLocal = e.readBoolean();
    this._networks = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._networks.push(new WiredLinkNetwork(e));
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
