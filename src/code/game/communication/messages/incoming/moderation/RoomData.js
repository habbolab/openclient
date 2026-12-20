var RoomData = class {
  static {
    __name(this, "RoomData");
  }
  _exists;
  _name = "";
  _desc = "";
  _tags = [];
  _disposed = false;
  constructor(wrapper) {
    this._exists = wrapper.readBoolean();
    if (!this.exists) return;
    this._name = wrapper.readString();
    this._desc = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._tags.push(wrapper.readString());
  }
  get name() {
    return this._name;
  }
  get desc() {
    return this._desc;
  }
  get tags() {
    return this._tags;
  }
  get exists() {
    return this._exists;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._tags = [];
    }
  }
};
