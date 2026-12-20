var RoomTradingLevelEnum = class RoomTradingLevelEnum {
  static {
    __name(this, "RoomTradingLevelEnum");
  }
  static FREE_TRADING = 2;
  static NO_TRADING = 0;
  static ROOM_CONTROLLER_REQUIRED = 1;
  static getLocalizationKey(level) {
    switch (level) {
      case RoomTradingLevelEnum.FREE_TRADING:
        return "${trading.mode.free}";
      case RoomTradingLevelEnum.ROOM_CONTROLLER_REQUIRED:
        return "${trading.mode.controller}";
      case RoomTradingLevelEnum.NO_TRADING:
        return "${trading.mode.not.allowed}";
      default:
        return "";
    }
  }
};
