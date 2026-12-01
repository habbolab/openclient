var WiredLinkConnectionsMessageParser = class {
  static {
    __name(this, "WiredLinkConnectionsMessageParser");
  }
  _roomId = 0;
  _furniId = 0;
  _networkId = null;
  _connections = null;
  flush() {
    this._roomId = 0;
    this._furniId = 0;
    this._networkId = "0";
    this._connections = [];
    return true;
  }
  parse(e) {
    this._roomId = e.readInteger();
    this._furniId = e.readInteger();
    this._networkId = e.readString();
    this._connections = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._connections.push(new WiredLinkConnection(e));
    return true;
  }
  get roomId() {
    return this._roomId;
  }
  get furniId() {
    return this._furniId;
  }
  get networkId() {
    return this._networkId;
  }
  get connections() {
    return this._connections;
  }
};
