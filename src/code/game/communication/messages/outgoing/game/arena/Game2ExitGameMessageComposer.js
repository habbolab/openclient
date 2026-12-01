var Game2ExitGameMessageComposer = class {
  static {
    __name(this, "Game2ExitGameMessageComposer");
  }
  constructor(e = true) {
    this._returnToRoom = e;
  }
  getMessageArray() {
    return [this._returnToRoom];
  }
  dispose() {}
};
