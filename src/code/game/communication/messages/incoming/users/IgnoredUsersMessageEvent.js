var IgnoredUsersMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "IgnoredUsersMessageEvent");
  }
  constructor(e) {
    super(e, IgnoredUsersMessageParser);
  }
  get ignoredUserIds() {
    return this._parser.ignoredUsers;
  }
};
