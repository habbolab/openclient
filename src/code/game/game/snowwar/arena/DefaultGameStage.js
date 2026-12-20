var DefaultGameStage = class {
  static {
    __name(this, "DefaultGameStage");
  }
  _gameArena = null;
  _gameLevel = null;
  _disposed = false;
  dispose() {
    this._disposed = true;
    this._gameArena = null;
    this._gameLevel = null;
  }
  get disposed() {
    return this._disposed;
  }
  initialize(gameArena, gameLevel) {
    this._gameArena = gameArena;
    this._gameLevel = gameLevel;
  }
  get gameArena() {
    return this._gameArena;
  }
  get gameLevelData() {
    return this._gameLevel;
  }
  get roomType() {
    return "";
  }
};
