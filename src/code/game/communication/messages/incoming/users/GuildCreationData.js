var GuildCreationData = class {
  static {
    __name(this, "GuildCreationData");
  }
  costInCredits;
  ownedRooms = [];
  badgeSettings = [];
  constructor(e) {
    this.costInCredits = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      this.ownedRooms.push(new RoomEntryData(e.readInteger(), e.readString(), e.readBoolean()));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this.badgeSettings.push(new GuildBadgeSettings(e));
  }
  get exists() {
    return false;
  }
  get isOwner() {
    return true;
  }
  get groupId() {
    return 0;
  }
  get groupName() {
    return "";
  }
  get groupDesc() {
    return "";
  }
  get baseRoomId() {
    return 0;
  }
  get primaryColorId() {
    return 0;
  }
  get secondaryColorId() {
    return 0;
  }
  get locked() {
    return false;
  }
  get url() {
    return "";
  }
  get guildType() {
    return 0;
  }
  get guildRightsLevel() {
    return 0;
  }
  get badgeCode() {
    return "";
  }
  get membershipCount() {
    return 0;
  }
};
