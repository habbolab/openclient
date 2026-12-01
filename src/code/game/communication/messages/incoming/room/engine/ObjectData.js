var ObjectData = class {
  static {
    __name(this, "ObjectData");
  }
  _id;
  _state;
  _data;
  constructor(e, t, r) {
    this._id = e;
    this._state = t;
    this._data = r;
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
