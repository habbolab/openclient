var RoomData = class {
  static {
    __name(this, "RoomData");
  }
  _exists;
  _name = "";
  _desc = "";
  _tags = [];
  _disposed = false;
  constructor(e) {
    this._exists = e.readBoolean();
    if (!this.exists) return;
    this._name = e.readString();
    this._desc = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._tags.push(e.readString());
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
