var GuildEditData = class {
  static {
    __name(this, "GuildEditData");
  }
  ownedRooms = [];
  isOwner;
  groupId;
  groupName;
  groupDesc;
  baseRoomId;
  primaryColorId;
  secondaryColorId;
  guildType;
  guildRightsLevel;
  locked;
  url;
  badgeSettings = [];
  badgeCode;
  membershipCount;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      this.ownedRooms.push(new RoomEntryData(wrapper.readInteger(), wrapper.readString(), wrapper.readBoolean()));
    this.isOwner = wrapper.readBoolean();
    this.groupId = wrapper.readInteger();
    this.groupName = wrapper.readString();
    this.groupDesc = wrapper.readString();
    this.baseRoomId = wrapper.readInteger();
    this.primaryColorId = wrapper.readInteger();
    this.secondaryColorId = wrapper.readInteger();
    this.guildType = wrapper.readInteger();
    this.guildRightsLevel = wrapper.readInteger();
    this.locked = wrapper.readBoolean();
    this.url = wrapper.readString();
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.badgeSettings.push(new GuildBadgeSettings(wrapper));
    this.badgeCode = wrapper.readString();
    this.membershipCount = wrapper.readInteger();
  }
  get exists() {
    return true;
  }
};
