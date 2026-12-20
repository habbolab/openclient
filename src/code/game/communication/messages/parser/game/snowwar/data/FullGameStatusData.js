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
  constructor(wrapper) {
    this.parse(wrapper);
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
  parse(wrapper) {
    wrapper.readInteger();
    this._remainingTimeSeconds = wrapper.readInteger();
    this._durationInSeconds = wrapper.readInteger();
    this._gameObjects = new GameObjectsData(wrapper);
    wrapper.readInteger();
    this._numberOfTeams = wrapper.readInteger();
    this._gameStatus = new GameStatusData(wrapper);
    this._mode =
      wrapper.bytesAvailable > 0
        ? parseSnowStormMode(wrapper.readInteger())
        : snowStormModeFromTeamCount(this._numberOfTeams);
  }
};
