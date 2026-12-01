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
  constructor(e) {
    this.groupId = e.readInteger();
    this.isGuild = e.readBoolean();
    this.type = e.readInteger();
    this.groupName = e.readString();
    this.description = e.readString();
    this.badgeCode = e.readString();
    this.roomId = e.readInteger();
    this.roomName = e.readString();
    this.status = e.readInteger();
    this.totalMembers = e.readInteger();
    this.favourite = e.readBoolean();
    this.creationDate = e.readString();
    this.isOwner = e.readBoolean();
    this.isAdmin = e.readBoolean();
    this.ownerName = e.readString();
    this.openDetails = e.readBoolean();
    this.membersCanDecorate = e.readBoolean();
    this.pendingMemberCount = e.readInteger();
    this.hasBoard = e.readBoolean();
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
