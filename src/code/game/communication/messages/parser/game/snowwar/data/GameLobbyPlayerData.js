var gameLobbyPlayerDataDefineProperty = Object.defineProperty;
var gameLobbyPlayerDataSetName = __name(
  (target, value) => gameLobbyPlayerDataDefineProperty(target, "name", { value, configurable: true }),
  "__name",
);
var GameLobbyPlayerData = class {
  static {
    __name(this, "GameLobbyPlayerData");
  }
  static {
    gameLobbyPlayerDataSetName(this, "GameLobbyPlayerData");
  }
  static comparePlayersByTotalScore = gameLobbyPlayerDataSetName((playerA, playerB) => {
    let totalScore = playerA.totalScore;
    let otherTotalScore = playerB.totalScore;
    return totalScore < otherTotalScore ? 1 : totalScore === otherTotalScore ? 0 : -1;
  }, "comparePlayersByTotalScore");
  static comparePlayersBySkillLevel = gameLobbyPlayerDataSetName((playerA, playerB) => {
    let skillLevel = playerA.skillLevel;
    let otherSkillLevel = playerB.skillLevel;
    return skillLevel < otherSkillLevel ? 1 : skillLevel === otherSkillLevel ? 0 : -1;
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
