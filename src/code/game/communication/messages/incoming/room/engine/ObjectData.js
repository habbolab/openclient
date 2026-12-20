var ObjectData = class {
  static {
    __name(this, "ObjectData");
  }
  _id;
  _state;
  _data;
  constructor(e, state, data) {
    this._id = e;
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
