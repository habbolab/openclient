var gameLobbyPlayerDataDefineProperty = Object.defineProperty;
var gameLobbyPlayerDataSetName = __name(
  (i, value) => gameLobbyPlayerDataDefineProperty(i, "name", { value, configurable: true }),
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
    let totalScore = e.totalScore;
    let totalScore2 = t.totalScore;
    return totalScore < totalScore2 ? 1 : totalScore === totalScore2 ? 0 : -1;
  }, "comparePlayersByTotalScore");
  static comparePlayersBySkillLevel = gameLobbyPlayerDataSetName((e, t) => {
    let skillLevel = e.skillLevel;
    let skillLevel2 = t.skillLevel;
    return skillLevel < skillLevel2 ? 1 : skillLevel === skillLevel2 ? 0 : -1;
  }, "comparePlayersBySkillLevel");
  _userId;
  _name;
  _figure;
  _gender;
  _teamId;
  _skillLevel;
  _totalScore;
  _scoreToNextLevel;
  constructor(wrapper) {
    this._userId = wrapper.readInteger();
    this._name = wrapper.readString();
    this._figure = wrapper.readString();
    this._gender = wrapper.readString();
    this._teamId = wrapper.readInteger();
    this._skillLevel = wrapper.readInteger();
    this._totalScore = wrapper.readInteger();
    this._scoreToNextLevel = wrapper.readInteger();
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
