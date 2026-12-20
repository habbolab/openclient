var HabboGroupDetailsData = class HabboGroupDetailsData {
  static {
    __name(this, "HabboGroupDetailsData");
  }
  static TYPE_REGULAR = 0;
  static TYPE_EXCLUSIVE = 1;
  static TYPE_PRIVATE = 2;
  static TYPE_LARGE = 3;
  static TYPE_LARGE_EXCLUSIVE = 4;
  static STATUS_NOT_MEMBER = 0;
  static STATUS_MEMBER = 1;
  static STATUS_PENDING = 2;
  groupId;
  isGuild;
  type;
  groupName;
  description;
  badgeCode;
  roomId;
  roomName;
  status;
  totalMembers;
  favourite;
  creationDate;
  isOwner;
  isAdmin;
  ownerName;
  openDetails;
  membersCanDecorate;
  pendingMemberCount;
  hasBoard;
  constructor(wrapper) {
    this.groupId = wrapper.readInteger();
    this.isGuild = wrapper.readBoolean();
    this.type = wrapper.readInteger();
    this.groupName = wrapper.readString();
    this.description = wrapper.readString();
    this.badgeCode = wrapper.readString();
    this.roomId = wrapper.readInteger();
    this.roomName = wrapper.readString();
    this.status = wrapper.readInteger();
    this.totalMembers = wrapper.readInteger();
    this.favourite = wrapper.readBoolean();
    this.creationDate = wrapper.readString();
    this.isOwner = wrapper.readBoolean();
    this.isAdmin = wrapper.readBoolean();
    this.ownerName = wrapper.readString();
    this.openDetails = wrapper.readBoolean();
    this.membersCanDecorate = wrapper.readBoolean();
    this.pendingMemberCount = wrapper.readInteger();
    this.hasBoard = wrapper.readBoolean();
  }
  get joiningAllowed() {
    return (
      this.status === HabboGroupDetailsData.STATUS_NOT_MEMBER &&
      (this.type === HabboGroupDetailsData.TYPE_REGULAR || this.type === HabboGroupDetailsData.TYPE_LARGE_EXCLUSIVE)
    );
  }
  get requestMembershipAllowed() {
    return (
      this.status === HabboGroupDetailsData.STATUS_NOT_MEMBER && this.type === HabboGroupDetailsData.TYPE_EXCLUSIVE
    );
  }
  get leaveAllowed() {
    return this.isGuild && !this.isOwner && this.status === HabboGroupDetailsData.STATUS_MEMBER;
  }
};
