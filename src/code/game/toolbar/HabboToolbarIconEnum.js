var HabboToolbarIconEnum = class HabboToolbarIconEnum {
  static {
    __name(this, "HabboToolbarIconEnum");
  }
  static ACHIEVEMENTS = "HTIE_ICON_ACHIEVEMENTS";
  static BUILDER = "HTIE_ICON_BUILDER";
  static CAMERA = "HTIE_ICON_CAMERA";
  static CATALOGUE = "HTIE_ICON_CATALOGUE";
  static EXT_GROUP = "HTIE_EXT_GROUP";
  static GAMES = "HTIE_ICON_GAMES";
  static GUIDE = "HTIE_ICON_GUIDE";
  static HELP = "HTIE_ICON_HELP";
  static HOME = "HTIE_ICON_HOME";
  static INVENTORY = "HTIE_ICON_INVENTORY";
  static MEMENU = "HTIE_ICON_MEMENU";
  static NAVIGATOR = "HTIE_ICON_NAVIGATOR";
  static NAVIGATOR_ME_TAB = "HTIE_ICON_NAVIGATOR_ME_TAB";
  static PROGRESSION = "HTIE_ICON_PROGRESSION";
  static RECEPTION = "HTIE_ICON_RECEPTION";
  static ROOMINFO = "HTIE_ICON_ROOMINFO";
  static STORIES = "HTIE_ICON_STORIES";
  static WIRED_MENU = "HTIE_ICON_WIRED_MENU";
  static _TOOLBAR_NAMES = {
    [HabboToolbarIconEnum.HELP]: "HELP",
    [HabboToolbarIconEnum.NAVIGATOR]: "NAVIGATOR",
    [HabboToolbarIconEnum.CATALOGUE]: "CATALOGUE",
    [HabboToolbarIconEnum.INVENTORY]: "INVENTORY",
    [HabboToolbarIconEnum.PROGRESSION]: "PROGRESSION",
    [HabboToolbarIconEnum.ACHIEVEMENTS]: "ACHIEVEMENTS",
    [HabboToolbarIconEnum.MEMENU]: "MEMENU",
    [HabboToolbarIconEnum.GAMES]: "GAMES",
    [HabboToolbarIconEnum.STORIES]: "STORIES",
    [HabboToolbarIconEnum.RECEPTION]: "RECEPTION",
    [HabboToolbarIconEnum.HOME]: "HOME",
    [HabboToolbarIconEnum.GUIDE]: "GUIDE",
    [HabboToolbarIconEnum.BUILDER]: "BUILDER",
    [HabboToolbarIconEnum.CAMERA]: "CAMERA",
    [HabboToolbarIconEnum.WIRED_MENU]: "WIRED_MENU",
  };
  static getIconName(iconType) {
    return HabboToolbarIconEnum._TOOLBAR_NAMES[iconType] ?? "";
  }
};
