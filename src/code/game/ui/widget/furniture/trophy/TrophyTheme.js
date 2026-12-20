var TrophyTheme = class TrophyTheme {
  static {
    __name(this, "TrophyTheme");
  }
  static GOLD = 0;
  static SILVER = 1;
  static BRONZE = 2;
  static DEFAULT_BACKGROUND_TINT = 16777215;
  static BACKGROUND_ASSET_NAMES = ["trophy_bg_gold", "trophy_bg_silver", "trophy_bg_bronze"];
  static HEADER_COLORS = [4293707079, 4291411404, 4290279476];
  static normalize(theme) {
    return theme < TrophyTheme.GOLD || theme > TrophyTheme.BRONZE ? TrophyTheme.GOLD : theme;
  }
  static getBackgroundAssetName(theme) {
    return (
      TrophyTheme.BACKGROUND_ASSET_NAMES[TrophyTheme.normalize(theme)] ??
      TrophyTheme.BACKGROUND_ASSET_NAMES[TrophyTheme.GOLD]
    );
  }
  static getHeaderColor(theme) {
    return TrophyTheme.HEADER_COLORS[TrophyTheme.normalize(theme)] ?? TrophyTheme.HEADER_COLORS[TrophyTheme.GOLD];
  }
};
