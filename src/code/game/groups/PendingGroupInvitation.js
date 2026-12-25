var PendingGroupInvitation = class {
  constructor(invitationId, pendingInvitationId, group) {
    this.invitationId = invitationId;
    this.pendingInvitationId = pendingInvitationId;
    this.group = group;
  }
  static {
    __name(this, "PendingGroupInvitation");
  }
};
