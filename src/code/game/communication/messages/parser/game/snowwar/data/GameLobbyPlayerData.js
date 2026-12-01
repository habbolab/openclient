var gameLobbyPlayerDataDefineProperty = Object.defineProperty;
var gameLobbyPlayerDataSetName = __name(
  (i, e) => gameLobbyPlayerDataDefineProperty(i, "name", { value: e, configurable: true }),
  "__name",
);
var GameLobbyPlayerData = class {
  static {
    __name(this, "GameLobbyPlayerData");
  }
  static {
    gameLobbyPlayerDataSetName(this, "GameLobbyPlayerData");
  }
  static comparePlayersByTotalScore = gameLobbyPlayerDataSetName((e, t) => {
    let r = e.totalScore;
    let a = t.totalScore;
    return r < a ? 1 : r === a ? 0 : -1;
  }, "comparePlayersByTotalScore");
  static comparePlayersBySkillLevel = gameLobbyPlayerDataSetName((e, t) => {
    let r = e.skillLevel;
    let a = t.skillLevel;
    return r < a ? 1 : r === a ? 0 : -1;
  }, "comparePlayersBySkillLevel");
  _userId;
  _name;
  _figure;
  _gender;
  _teamId;
  _skillLevel;
  _totalScore;
  _scoreToNextLevel;
  constructor(e) {
    this._userId = e.readInteger();
    this._name = e.readString();
    this._figure = e.readString();
    this._gender = e.readString();
    this._teamId = e.readInteger();
    this._skillLevel = e.readInteger();
    this._totalScore = e.readInteger();
    this._scoreToNextLevel = e.readInteger();
  }
  get userId() {
    return this._userId;
  }
  get name() {
    return this._name;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get teamId() {
    return this._teamId;
  }
  get skillLevel() {
    return this._skillLevel;
  }
  get totalScore() {
    return this._totalScore;
  }
  get scoreToNextLevel() {
    return this._scoreToNextLevel;
  }
};
