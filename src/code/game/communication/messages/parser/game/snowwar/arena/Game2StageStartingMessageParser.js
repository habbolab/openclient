var Game2StageStartingMessageParser = class {
  static {
    __name(this, "Game2StageStartingMessageParser");
  }
  _gameObjects = null;
  _gameType = 0;
  _roomType = "";
  _countDown = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._gameType = e.readInteger();
    this._roomType = e.readString();
    this._countDown = e.readInteger();
    this._gameObjects = new GameObjectsData(e);
    return true;
  }
  get gameObjects() {
    return this._gameObjects;
  }
  get gameType() {
    return this._gameType;
  }
  get roomType() {
    return this._roomType;
  }
  get countDown() {
    return this._countDown;
  }
};
