var FullGameStatusData = class {
  static {
    __name(this, "FullGameStatusData");
  }
  _remainingTimeSeconds = 0;
  _durationInSeconds = 0;
  _gameObjects = null;
  _numberOfTeams = 0;
  _gameStatus = null;
  _mode = 0;
  constructor(e) {
    this.parse(e);
  }
  get remainingTimeSeconds() {
    return this._remainingTimeSeconds;
  }
  get durationInSeconds() {
    return this._durationInSeconds;
  }
  get gameObjects() {
    return this._gameObjects;
  }
  get teamCount() {
    return this._numberOfTeams;
  }
  get gameStatus() {
    return this._gameStatus;
  }
  get mode() {
    return this._mode;
  }
  parse(e) {
    e.readInteger();
    this._remainingTimeSeconds = e.readInteger();
    this._durationInSeconds = e.readInteger();
    this._gameObjects = new GameObjectsData(e);
    e.readInteger();
    this._numberOfTeams = e.readInteger();
    this._gameStatus = new GameStatusData(e);
    this._mode =
      e.bytesAvailable > 0 ? parseSnowStormMode(e.readInteger()) : snowStormModeFromTeamCount(this._numberOfTeams);
  }
};
