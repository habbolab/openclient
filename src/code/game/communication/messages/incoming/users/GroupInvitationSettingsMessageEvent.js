var GroupInvitationSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GroupInvitationSettingsMessageEvent");
  }
  constructor(callback) {
    super(callback, GroupInvitationSettingsMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: GroupInvitationSettingsMessageParser });
  }
};
