var GroupInvitationActionResultMessageParser = class {
  static {
    __name(this, "GroupInvitationActionResultMessageParser");
  }
  invitationId = 0;
  groupId = 0;
  action = 0;
  resultCode = 0;
  isAlreadyRemoved = false;
  hasInvitationCount = false;
  invitationCount = 0;
  hasGroup = false;
  group = null;
  flush() {
    this.group = null;
    return true;
  }
  parse(wrapper) {
    this.invitationId = wrapper.readInteger();
    this.groupId = wrapper.readInteger();
    this.action = wrapper.readInteger();
    this.resultCode = wrapper.readInteger();
    this.isAlreadyRemoved = wrapper.readBoolean();
    this.hasInvitationCount = wrapper.readBoolean();
    this.invitationCount = this.hasInvitationCount ? wrapper.readInteger() : 0;
    this.hasGroup = wrapper.readBoolean();
    this.group = this.hasGroup ? new HabboGroupSummaryData(wrapper) : null;
    return true;
  }
};
