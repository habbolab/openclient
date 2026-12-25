var GroupInvitationUpdateMessageParser = class {
  static {
    __name(this, "GroupInvitationUpdateMessageParser");
  }
  changeType = 0;
  invitationId = 0;
  groupId = 0;
  invitationCount = 0;
  pendingInvitationId = 0;
  inviterId = 0;
  inviterName = "";
  group = null;
  flush() {
    this.group = null;
    this.invitationCount = 0;
    this.pendingInvitationId = 0;
    this.inviterId = 0;
    this.inviterName = "";
    return true;
  }
  parse(wrapper) {
    this.changeType = wrapper.readInteger();
    this.invitationId = wrapper.readInteger();
    this.groupId = wrapper.readInteger();
    this.invitationCount = wrapper.readInteger();
    if (this.changeType === 0) {
      this.pendingInvitationId = wrapper.readInteger();
      this.group = new HabboGroupSummaryData(wrapper);
      this.inviterId = wrapper.readInteger();
      this.inviterName = wrapper.readString();
    }
    return true;
  }
};
