var ApproveNameMessageComposer = class {
  static {
    __name(this, "ApproveNameMessageComposer");
  }
  _name;
  _type;
  constructor(e, t) {
    this._name = e;
    this._type = t;
  }
  getMessageArray() {
    return [this._name, this._type];
  }
  dispose() {}
};
