var GroupInvitationCountUpdatedEvent = class GroupInvitationCountUpdatedEvent extends FlashEvent {
  constructor(t) {
    super(GroupInvitationCountUpdatedEvent.UPDATED);
    this.count = t;
  }
  static {
    __name(this, "GroupInvitationCountUpdatedEvent");
  }
  static UPDATED = "groupInvitationCountUpdated";
  clone() {
    return new GroupInvitationCountUpdatedEvent(this.count);
  }
};
