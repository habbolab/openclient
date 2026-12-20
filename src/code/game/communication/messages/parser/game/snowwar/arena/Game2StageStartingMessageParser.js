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
  parse(wrapper) {
    this._gameType = wrapper.readInteger();
    this._roomType = wrapper.readString();
    this._countDown = wrapper.readInteger();
    this._gameObjects = new GameObjectsData(wrapper);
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
