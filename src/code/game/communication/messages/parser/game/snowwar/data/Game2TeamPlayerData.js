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
  constructor(teamId, wrapper) {
    this._teamId = teamId;
    this._userName = wrapper.readString();
    this._userId = wrapper.readInteger();
    this._figure = wrapper.readString();
    this._gender = wrapper.readString();
    this._score = wrapper.readInteger();
    this._playerStats = new Game2PlayerStatsData(wrapper);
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
  set willRejoin(willRejoin) {
    this._willRejoin = willRejoin;
  }
};
