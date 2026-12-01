var Game2TeamPlayerData = class {
  static {
    __name(this, "Game2TeamPlayerData");
  }
  _userId = 0;
  _userName = "";
  _score = 0;
  _figure = "";
  _gender = "";
  _playerStats = null;
  _teamId = 0;
  _willRejoin = false;
  constructor(e, t) {
    this._teamId = e;
    this._userName = t.readString();
    this._userId = t.readInteger();
    this._figure = t.readString();
    this._gender = t.readString();
    this._score = t.readInteger();
    this._playerStats = new Game2PlayerStatsData(t);
    this._willRejoin = false;
  }
  get userId() {
    return this._userId;
  }
  get score() {
    return this._score;
  }
  get userName() {
    return this._userName;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get playerStats() {
    return this._playerStats;
  }
  get teamId() {
    return this._teamId;
  }
  get willRejoin() {
    return this._willRejoin;
  }
  set willRejoin(e) {
    this._willRejoin = e;
  }
};
