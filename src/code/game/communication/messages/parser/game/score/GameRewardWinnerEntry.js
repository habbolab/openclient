var GameRewardWinnerEntry = class {
  static {
    __name(this, "GameRewardWinnerEntry");
  }
  _name;
  _figure;
  _gender;
  _rank;
  _score;
  constructor(e) {
    this._name = e.readString();
    this._figure = e.readString();
    this._gender = e.readString();
    this._rank = e.readInteger();
    this._score = e.readInteger();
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
  get rank() {
    return this._rank;
  }
  get score() {
    return this._score;
  }
};
