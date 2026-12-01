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
  constructor(e) {
    this._userId = e.readInteger();
    this._score = e.readInteger();
    this._rank = e.readInteger();
    this._name = e.readString();
    this._figure = e.readString();
    this._gender = e.readString();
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
