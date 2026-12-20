var GroupInvitationActionResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationActionResultMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupInvitationActionResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationActionResultMessageParser });
  }
};
