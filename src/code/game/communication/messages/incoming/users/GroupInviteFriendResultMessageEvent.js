var GroupInviteFriendResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInviteFriendResultMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupInviteFriendResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInviteFriendResultMessageParser });
  }
};
