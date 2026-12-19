var GroupInvitationCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationCountMessageEvent");
  }
  constructor(e) {
    super(e, GroupInvitationCountMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationCountMessageParser });
  }
};
