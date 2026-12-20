var RoomObjectUserTypes = class RoomObjectUserTypes {
  static {
    __name(this, "RoomObjectUserTypes");
  }
  static BOT = "bot";
  static MONSTERPLANT = "monsterplant";
  static PET = "pet";
  static RENTABLE_BOT = "rentable_bot";
  static USER = "user";
  static TYPE_IDS_BY_NAME = new Map([
    [RoomObjectUserTypes.USER, 1],
    [RoomObjectUserTypes.PET, 2],
    [RoomObjectUserTypes.BOT, 3],
    [RoomObjectUserTypes.RENTABLE_BOT, 4],
  ]);
  static getTypeId(name) {
    return this.TYPE_IDS_BY_NAME.get(name) ?? 0;
  }
  static getName(typeId) {
    for (let [name, id] of this.TYPE_IDS_BY_NAME.entries()) if (id === typeId) return name;
    return null;
  }
  static getVisualizationType(type) {
    switch (type) {
      case RoomObjectUserTypes.BOT:
      case RoomObjectUserTypes.RENTABLE_BOT:
        return RoomObjectUserTypes.USER;
      default:
        return type;
    }
  }
};
