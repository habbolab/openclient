var GameRewardWinnerEntry = class {
  static {
    __name(this, "GameRewardWinnerEntry");
  }
  _name;
  _figure;
  _gender;
  _rank;
  _score;
  constructor(wrapper) {
    this._name = wrapper.readString();
    this._figure = wrapper.readString();
    this._gender = wrapper.readString();
    this._rank = wrapper.readInteger();
    this._score = wrapper.readInteger();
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
