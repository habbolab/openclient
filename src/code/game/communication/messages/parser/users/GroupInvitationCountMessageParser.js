var GroupInvitationCountMessageParser = class {
  static {
    __name(this, "GroupInvitationCountMessageParser");
  }
  invitationCount = 0;
  flush() {
    this.invitationCount = 0;
    return true;
  }
  parse(wrapper) {
    this.invitationCount = wrapper.readInteger();
    return true;
  }
};
