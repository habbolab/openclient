var GroupInviteFriendResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInviteFriendResultMessageEvent");
  }
  constructor(e) {
    super(e, GroupInviteFriendResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInviteFriendResultMessageParser });
  }
};
