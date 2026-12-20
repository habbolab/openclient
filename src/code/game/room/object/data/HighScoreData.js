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
  set score(score) {
    this._score = score;
  }
  get users() {
    return this._users;
  }
  set users(users) {
    this._users = users;
  }
  addUser(user) {
    this._users.push(user);
  }
};
