var GroupInvitationUpdateMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationUpdateMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupInvitationUpdateMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationUpdateMessageParser });
  }
};
