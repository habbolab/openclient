var DanceMessageComposer = class {
  static {
    __name(this, "DanceMessageComposer");
  }
  constructor(e) {
    this._style = e;
  }
  getMessageArray() {
    return [this._style];
  }
  dispose() {}
};
