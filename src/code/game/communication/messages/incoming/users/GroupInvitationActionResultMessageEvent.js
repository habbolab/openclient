var GroupInvitationActionResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationActionResultMessageEvent");
  }
  constructor(e) {
    super(e, GroupInvitationActionResultMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationActionResultMessageParser });
  }
};
