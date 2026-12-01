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
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      this.ownedRooms.push(new RoomEntryData(e.readInteger(), e.readString(), e.readBoolean()));
    this.isOwner = e.readBoolean();
    this.groupId = e.readInteger();
    this.groupName = e.readString();
    this.groupDesc = e.readString();
    this.baseRoomId = e.readInteger();
    this.primaryColorId = e.readInteger();
    this.secondaryColorId = e.readInteger();
    this.guildType = e.readInteger();
    this.guildRightsLevel = e.readInteger();
    this.locked = e.readBoolean();
    this.url = e.readString();
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.badgeSettings.push(new GuildBadgeSettings(e));
    this.badgeCode = e.readString();
    this.membershipCount = e.readInteger();
  }
  get exists() {
    return true;
  }
};
