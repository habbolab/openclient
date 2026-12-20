var WiredLinkNetwork = class {
  static {
    __name(this, "WiredLinkNetwork");
  }
  _id;
  _name;
  _connectionCount;
  _linkedInCurrentRoom;
  constructor(wrapper) {
    this._id = wrapper.readString();
    this._name = wrapper.readString();
    this._connectionCount = wrapper.readInteger();
    this._linkedInCurrentRoom = wrapper.readBoolean();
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
