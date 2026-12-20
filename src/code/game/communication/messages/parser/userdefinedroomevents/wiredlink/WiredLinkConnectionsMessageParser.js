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
  parse(wrapper) {
    this._roomId = wrapper.readInteger();
    this._furniId = wrapper.readInteger();
    this._networkId = wrapper.readString();
    this._connections = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._connections.push(new WiredLinkConnection(wrapper));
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
