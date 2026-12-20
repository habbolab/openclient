var ApproveNameMessageComposer = class {
  static {
    __name(this, "ApproveNameMessageComposer");
  }
  _name;
  _type;
  constructor(name, type) {
    this._name = name;
    this._type = type;
  }
  getMessageArray() {
    return [this._name, this._type];
  }
  dispose() {}
};
