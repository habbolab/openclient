var GroupInvitationSettingsMessageParser = class {
  static {
    __name(this, "GroupInvitationSettingsMessageParser");
  }
  resultCode = 0;
  mode = 0;
  flush() {
    this.resultCode = 0;
    this.mode = 0;
    return true;
  }
  parse(wrapper) {
    this.resultCode = wrapper.readInteger();
    this.mode = wrapper.readInteger();
    return true;
  }
};
