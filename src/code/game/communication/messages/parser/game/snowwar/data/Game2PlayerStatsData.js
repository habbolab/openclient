var Game2PlayerStatsData = class {
  static {
    __name(this, "Game2PlayerStatsData");
  }
  _score;
  _kills;
  _deaths;
  _snowballHits;
  _snowballHitsTaken;
  _snowballsThrown;
  _snowballsCreated;
  _snowballsFromMachine;
  _friendlyHits;
  _friendlyKills;
  constructor(wrapper) {
    this._score = wrapper.readInteger();
    this._kills = wrapper.readInteger();
    this._deaths = wrapper.readInteger();
    this._snowballHits = wrapper.readInteger();
    this._snowballHitsTaken = wrapper.readInteger();
    this._snowballsThrown = wrapper.readInteger();
    this._snowballsCreated = wrapper.readInteger();
    this._snowballsFromMachine = wrapper.readInteger();
    this._friendlyHits = wrapper.readInteger();
    this._friendlyKills = wrapper.readInteger();
  }
  get score() {
    return this._score;
  }
  get kills() {
    return this._kills;
  }
  get deaths() {
    return this._deaths;
  }
  get snowballHits() {
    return this._snowballHits;
  }
  get snowballHitsTaken() {
    return this._snowballHitsTaken;
  }
  get snowballsThrown() {
    return this._snowballsThrown;
  }
  get snowballsCreated() {
    return this._snowballsCreated;
  }
  get snowballsFromMachine() {
    return this._snowballsFromMachine;
  }
  get friendlyHits() {
    return this._friendlyHits;
  }
  get friendlyKills() {
    return this._friendlyKills;
  }
};
