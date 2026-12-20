var GroupInvitationCountUpdatedEvent = class GroupInvitationCountUpdatedEvent extends FlashEvent {
  constructor(count) {
    super(GroupInvitationCountUpdatedEvent.UPDATED);
    this.count = count;
  }
  static {
    __name(this, "GroupInvitationCountUpdatedEvent");
  }
  static UPDATED = "groupInvitationCountUpdated";
  clone() {
    return new GroupInvitationCountUpdatedEvent(this.count);
  }
};
