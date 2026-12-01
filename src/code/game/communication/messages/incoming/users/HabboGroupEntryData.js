var HabboGroupEntryData = class {
  static {
    __name(this, "HabboGroupEntryData");
  }
  groupId;
  groupName;
  badgeCode;
  primaryColor;
  secondaryColor;
  favourite;
  ownerId;
  hasForum;
  constructor(e) {
    this.groupId = e.readInteger();
    this.groupName = e.readString();
    this.badgeCode = e.readString();
    this.primaryColor = e.readString();
    this.secondaryColor = e.readString();
    this.favourite = e.readBoolean();
    this.ownerId = e.readInteger();
    this.hasForum = e.readBoolean();
  }
};
