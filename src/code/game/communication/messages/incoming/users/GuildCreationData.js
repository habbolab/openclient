var GuildCreationData = class {
  static {
    __name(this, "GuildCreationData");
  }
  costInCredits;
  ownedRooms = [];
  badgeSettings = [];
  constructor(wrapper) {
    this.costInCredits = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      this.ownedRooms.push(new RoomEntryData(wrapper.readInteger(), wrapper.readString(), wrapper.readBoolean()));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.badgeSettings.push(new GuildBadgeSettings(wrapper));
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
