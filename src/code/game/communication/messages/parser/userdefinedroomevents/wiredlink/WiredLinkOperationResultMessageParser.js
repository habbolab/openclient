var WiredLinkOperationResultMessageParser = class {
  static {
    __name(this, "WiredLinkOperationResultMessageParser");
  }
  _roomId = 0;
  _furniId = 0;
  _operation = 0;
  _resultCode = 0;
  _hasConfiguration = false;
  _selectedNetworkId = null;
  _receiveLocal = false;
  _removedNetworkId = null;
  _networks = null;
  flush() {
    this._roomId = 0;
    this._furniId = 0;
    this._operation = 0;
    this._resultCode = 0;
    this._hasConfiguration = false;
    this._selectedNetworkId = "0";
    this._receiveLocal = false;
    this._removedNetworkId = "0";
    this._networks = [];
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._furniId = e.readInteger();
    this._operation = e.readInteger();
    this._resultCode = e.readInteger();
    this._hasConfiguration = e.readBoolean();
    this._selectedNetworkId = this._hasConfiguration ? e.readString() : "0";
    this._receiveLocal = this._hasConfiguration ? e.readBoolean() : false;
    this._removedNetworkId = e.readString();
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
  get operation() {
    return this._operation;
  }
  get resultCode() {
    return this._resultCode;
  }
  get hasConfiguration() {
    return this._hasConfiguration;
  }
  get selectedNetworkId() {
    return this._selectedNetworkId;
  }
  get receiveLocal() {
    return this._receiveLocal;
  }
  get removedNetworkId() {
    return this._removedNetworkId;
  }
  get networks() {
    return this._networks;
  }
};
