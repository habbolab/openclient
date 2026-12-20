var IgnoredUsersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IgnoredUsersMessageEvent");
  }
  constructor(callback) {
    super(callback, IgnoredUsersMessageParser);
  }
  get ignoredUserIds() {
    return this._parser.ignoredUsers;
  }
};
