var FurniId = class FurniId {
  static {
    __name(this, "FurniId");
  }
  static MAX_CLUB_FURNI_ID = 2147483647;
  static MIN_CLUB_FURNI_ID = FurniId.MAX_CLUB_FURNI_ID - 65535;
  static MAX_TEMP_FURNI_ID = FurniId.MIN_CLUB_FURNI_ID - 1;
  static MIN_TEMP_FURNI_ID = FurniId.MAX_TEMP_FURNI_ID - 16383;
  static MAX_NORMAL_FURNI_ID = FurniId.MIN_TEMP_FURNI_ID - 1;
  static isBuilderClubId(e) {
    return e >= FurniId.MIN_CLUB_FURNI_ID && e <= FurniId.MAX_CLUB_FURNI_ID;
  }
  static isTempId(e) {
    return e >= FurniId.MIN_TEMP_FURNI_ID && e <= FurniId.MAX_TEMP_FURNI_ID;
  }
  static isNormalId(e) {
    return e <= FurniId.MAX_NORMAL_FURNI_ID;
  }
};
