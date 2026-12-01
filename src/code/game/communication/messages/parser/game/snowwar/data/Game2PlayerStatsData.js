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
  constructor(e) {
    this._score = e.readInteger();
    this._kills = e.readInteger();
    this._deaths = e.readInteger();
    this._snowballHits = e.readInteger();
    this._snowballHitsTaken = e.readInteger();
    this._snowballsThrown = e.readInteger();
    this._snowballsCreated = e.readInteger();
    this._snowballsFromMachine = e.readInteger();
    this._friendlyHits = e.readInteger();
    this._friendlyKills = e.readInteger();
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
