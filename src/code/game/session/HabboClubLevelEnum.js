var HabboClubLevelEnum = class HabboClubLevelEnum {
  static {
    __name(this, "HabboClubLevelEnum");
  }
  static CLUB = 1;
  static NO_CLUB = 0;
  static VIP = 2;
  static HasClub(e) {
    return e >= HabboClubLevelEnum.CLUB;
  }
  static HasVip(e) {
    return e >= HabboClubLevelEnum.CLUB;
  }
};
