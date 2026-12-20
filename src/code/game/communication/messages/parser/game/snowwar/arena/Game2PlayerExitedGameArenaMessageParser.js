var Game2PlayerExitedGameArenaMessageParser = class {
  static {
    __name(this, "Game2PlayerExitedGameArenaMessageParser");
  }
  _userId = NaN;
  _playerGameObjectId = NaN;
  flush() {
    this._userId = NaN;
    this._playerGameObjectId = NaN;
    return true;
  }
  parse(wrapper) {
    this._userId = wrapper.readInteger();
    this._playerGameObjectId = wrapper.readInteger();
    return true;
  }
  get userId() {
    return this._userId;
  }
  get playerGameObjectId() {
    return this._playerGameObjectId;
  }
};
