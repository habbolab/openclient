var HabboClubLevelEnum = class HabboClubLevelEnum {
  static {
    __name(this, "HabboClubLevelEnum");
  }
  static CLUB = 1;
  static NO_CLUB = 0;
  static VIP = 2;
  static HasClub(clubLevel) {
    return clubLevel >= HabboClubLevelEnum.CLUB;
  }
  static HasVip(clubLevel) {
    return clubLevel >= HabboClubLevelEnum.CLUB;
  }
};
