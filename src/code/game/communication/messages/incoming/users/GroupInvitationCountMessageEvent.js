var GroupInvitationCountMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationCountMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupInvitationCountMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationCountMessageParser });
  }
};
