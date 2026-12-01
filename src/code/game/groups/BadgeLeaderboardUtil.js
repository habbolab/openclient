var BadgeLeaderboardUtil = class BadgeLeaderboardUtil {
  static {
    __name(this, "BadgeLeaderboardUtil");
  }
  static FRAME_STYLE_UNCOMMON = 10007;
  static LINK_ID = "badge_leaderboard";
  static LINK_PATTERN = `${BadgeLeaderboardUtil.LINK_ID}/`;
  static OWNER_COUNT_CAP = 1e3;
  static DEFAULT_RARITY = -1;
  static DEFAULT_PAGE = 0;
  static PAGE_SIZE = 10;
  static TOTAL_BADGES = 0;
  static BADGES_BY_RARITY = 1;
  static ACHIEVEMENT_LEVEL = 2;
  static FRAME_STYLE_TOTAL_BADGES = 1e4;
  static FRAME_STYLE_ACHIEVEMENT_LEVEL = 10001;
  static FRAME_STYLE_RARE = 10002;
  static FRAME_STYLE_VERY_RARE = 10003;
  static FRAME_STYLE_MYTHICAL = 10004;
  static FRAME_STYLE_LEGENDARY = 10005;
  static FRAME_STYLE_UNIQUE = 10006;
  static getLink(e, t = BadgeLeaderboardUtil.DEFAULT_RARITY, r = BadgeLeaderboardUtil.DEFAULT_PAGE) {
    return `${BadgeLeaderboardUtil.LINK_PATTERN}${e}/${t}/${r}`;
  }
  static getPageForRank(e) {
    return e < 0 ? BadgeLeaderboardUtil.DEFAULT_PAGE : Math.trunc(Math.max(0, e - 1) / BadgeLeaderboardUtil.PAGE_SIZE);
  }
  static formatOwnerCount(e) {
    return e >= BadgeLeaderboardUtil.OWNER_COUNT_CAP ? `${BadgeLeaderboardUtil.OWNER_COUNT_CAP}+` : String(e);
  }
  static shouldShowOwnerCount(e) {
    return e > 0 && e < BadgeLeaderboardUtil.OWNER_COUNT_CAP;
  }
};
