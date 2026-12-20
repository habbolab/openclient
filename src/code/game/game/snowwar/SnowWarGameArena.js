var SnowWarGameArena = class {
  constructor(mode = null) {
    this._mode = mode;
  }
  static {
    __name(this, "SnowWarGameArena");
  }
  _gameArena = null;
  _disposed = false;
  get mode() {
    return this._mode ?? (this._gameArena?.teamCount === 1 ? 1 : 0);
  }
  set mode(mode) {
    this._mode = mode;
  }
  dispose() {
    this._disposed = true;
    this._gameArena = null;
  }
  get disposed() {
    return this._disposed;
  }
  set gameArena(gameArena) {
    this._gameArena = gameArena;
  }
  get gameArena() {
    return this._gameArena;
  }
  getPulseInterval() {
    return 50;
  }
  getNumberOfSubTurns() {
    return 3;
  }
  createGameStage() {
    return new SnowWarGameStage();
  }
  pulse() {}
  isDeathMatch() {
    return this.mode === 1;
  }
};
