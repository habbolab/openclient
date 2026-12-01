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
  static getTypeId(e) {
    return this.TYPE_IDS_BY_NAME.get(e) ?? 0;
  }
  static getName(e) {
    for (let [t, r] of this.TYPE_IDS_BY_NAME.entries()) if (r === e) return t;
    return null;
  }
  static getVisualizationType(e) {
    switch (e) {
      case RoomObjectUserTypes.BOT:
      case RoomObjectUserTypes.RENTABLE_BOT:
        return RoomObjectUserTypes.USER;
      default:
        return e;
    }
  }
};
