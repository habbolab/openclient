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
  initialize(e, t) {
    this._gameArena = e;
    this._gameLevel = t;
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
