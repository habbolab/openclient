var FurniId = class FurniId {
  static {
    __name(this, "FurniId");
  }
  static MAX_CLUB_FURNI_ID = 2147483647;
  static MIN_CLUB_FURNI_ID = FurniId.MAX_CLUB_FURNI_ID - 65535;
  static MAX_TEMP_FURNI_ID = FurniId.MIN_CLUB_FURNI_ID - 1;
  static MIN_TEMP_FURNI_ID = FurniId.MAX_TEMP_FURNI_ID - 16383;
  static MAX_NORMAL_FURNI_ID = FurniId.MIN_TEMP_FURNI_ID - 1;
  static isBuilderClubId(furniId) {
    return furniId >= FurniId.MIN_CLUB_FURNI_ID && furniId <= FurniId.MAX_CLUB_FURNI_ID;
  }
  static isTempId(furniId) {
    return furniId >= FurniId.MIN_TEMP_FURNI_ID && furniId <= FurniId.MAX_TEMP_FURNI_ID;
  }
  static isNormalId(furniId) {
    return furniId <= FurniId.MAX_NORMAL_FURNI_ID;
  }
};
