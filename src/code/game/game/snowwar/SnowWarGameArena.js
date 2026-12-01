var SnowWarGameArena = class {
  constructor(e = null) {
    this._mode = e;
  }
  static {
    __name(this, "SnowWarGameArena");
  }
  _gameArena = null;
  _disposed = false;
  get mode() {
    return this._mode ?? (this._gameArena?.teamCount === 1 ? 1 : 0);
  }
  set mode(e) {
    this._mode = e;
  }
  dispose() {
    this._disposed = true;
    this._gameArena = null;
  }
  get disposed() {
    return this._disposed;
  }
  set gameArena(e) {
    this._gameArena = e;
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
