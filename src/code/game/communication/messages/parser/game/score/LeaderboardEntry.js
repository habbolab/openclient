var LeaderboardEntry = class {
  static {
    __name(this, "LeaderboardEntry");
  }
  _userId;
  _score;
  _rank;
  _name;
  _figure;
  _gender;
  constructor(wrapper) {
    this._userId = wrapper.readInteger();
    this._score = wrapper.readInteger();
    this._rank = wrapper.readInteger();
    this._name = wrapper.readString();
    this._figure = wrapper.readString();
    this._gender = wrapper.readString();
  }
  get userId() {
    return this._userId;
  }
  get score() {
    return this._score;
  }
  get rank() {
    return this._rank;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get name() {
    return this._name;
  }
};
