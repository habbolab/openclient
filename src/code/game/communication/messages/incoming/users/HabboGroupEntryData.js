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
  constructor(wrapper) {
    this.groupId = wrapper.readInteger();
    this.groupName = wrapper.readString();
    this.badgeCode = wrapper.readString();
    this.primaryColor = wrapper.readString();
    this.secondaryColor = wrapper.readString();
    this.favourite = wrapper.readBoolean();
    this.ownerId = wrapper.readInteger();
    this.hasForum = wrapper.readBoolean();
  }
};
