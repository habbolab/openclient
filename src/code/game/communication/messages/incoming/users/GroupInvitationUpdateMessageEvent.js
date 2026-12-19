var GroupInvitationUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationUpdateMessageEvent");
  }
  constructor(e) {
    super(e, GroupInvitationUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationUpdateMessageParser });
  }
};
