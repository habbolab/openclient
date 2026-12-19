var GroupInvitationSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationSettingsMessageEvent");
  }
  constructor(e) {
    super(e, GroupInvitationSettingsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationSettingsMessageParser });
  }
};
