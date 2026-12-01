var HighScoreData = class {
  static {
    __name(this, "HighScoreData");
  }
  _score;
  _users = [];
  constructor() {
    this._score = -1;
  }
  get score() {
    return this._score;
  }
  set score(e) {
    this._score = e;
  }
  get users() {
    return this._users;
  }
  set users(e) {
    this._users = e;
  }
  addUser(e) {
    this._users.push(e);
  }
};
