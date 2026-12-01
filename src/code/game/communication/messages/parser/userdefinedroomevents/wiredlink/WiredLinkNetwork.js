var WiredLinkNetwork = class {
  static {
    __name(this, "WiredLinkNetwork");
  }
  _id;
  _name;
  _connectionCount;
  _linkedInCurrentRoom;
  constructor(e) {
    this._id = e.readString();
    this._name = e.readString();
    this._connectionCount = e.readInteger();
    this._linkedInCurrentRoom = e.readBoolean();
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get connectionCount() {
    return this._connectionCount;
  }
  get linkedInCurrentRoom() {
    return this._linkedInCurrentRoom;
  }
};
