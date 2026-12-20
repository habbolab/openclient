var ObjectData = class {
  static {
    __name(this, "ObjectData");
  }
  _id;
  _state;
  _data;
  constructor(id, state, data) {
    this._id = id;
    this._state = state;
    this._data = data;
  }
  get id() {
    return this._id;
  }
  get state() {
    return this._state;
  }
  get data() {
    return this._data;
  }
};
