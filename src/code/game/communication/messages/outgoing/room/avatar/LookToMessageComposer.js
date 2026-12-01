var LookToMessageComposer = class {
  static {
    __name(this, "LookToMessageComposer");
  }
  _locX;
  _locY;
  constructor(e, t) {
    this._locX = e | 0;
    this._locY = t | 0;
  }
  getMessageArray() {
    return [this._locX, this._locY];
  }
  dispose() {}
};
