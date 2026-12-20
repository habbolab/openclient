var DanceMessageComposer = class {
  static {
    __name(this, "DanceMessageComposer");
  }
  constructor(style) {
    this._style = style;
  }
  getMessageArray() {
    return [this._style];
  }
  dispose() {}
};
