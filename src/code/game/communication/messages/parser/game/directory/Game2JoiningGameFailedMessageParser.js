var Game2JoiningGameFailedMessageParser = class {
  static {
    __name(this, "Game2JoiningGameFailedMessageParser");
  }
  static DUPLICATE_MACHINEID = 2;
  static INVITATION_REQUIRED = 3;
  static KICKED = 1;
  static NO_SPACE_IN_TEAM = 4;
  static TEAM_NOT_FOUND = 5;
  static USER_HAS_ACTIVE_INSTANCE = 6;
  static USER_HAS_NO_FREE_GAMES_LEFT = 8;
  static USER_HAS_PENDING_INSTANCE_REQUEST = 7;
  _reason = 0;
  get reason() {
    return this._reason;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._reason = wrapper.readInteger();
    return true;
  }
};
