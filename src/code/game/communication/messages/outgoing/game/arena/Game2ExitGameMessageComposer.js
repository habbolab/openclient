var Game2ExitGameMessageComposer = class {
  static {
    __name(this, "Game2ExitGameMessageComposer");
  }
  constructor(returnToRoom = true) {
    this._returnToRoom = returnToRoom;
  }
  getMessageArray() {
    return [this._returnToRoom];
  }
  dispose() {}
};
