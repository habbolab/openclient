var ConcurrentUsersGoalProgressMessageParser = class {
  static {
    __name(this, "ConcurrentUsersGoalProgressMessageParser");
  }
  _state = -1;
  _userCount = -1;
  _userCountGoal = -1;
  get state() {
    return this._state;
  }
  get userCount() {
    return this._userCount;
  }
  get userCountGoal() {
    return this._userCountGoal;
  }
  flush() {
    this._state = -1;
    this._userCount = -1;
    this._userCountGoal = -1;
    return true;
  }
  parse(e) {
    this._state = e.readInteger();
    this._userCount = e.readInteger();
    this._userCountGoal = e.readInteger();
    return true;
  }
};
