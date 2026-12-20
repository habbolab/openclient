var RoomWidgetUserInfoUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetUserInfoUpdateEvent");
  }
  static BOT = "RWUIUE_BOT";
  static DEFAULT_BOT_BADGE_ID = "BOT";
  static OWN_USER = "RWUIUE_OWN_USER";
  static PEER = "RWUIUE_PEER";
  static TRADE_REASON_NO_TRADINGROOM = 3;
  static TRADE_REASON_OK = 0;
  static TRADE_REASON_SHUTDOWN = 2;
  name = "";
  motto = "";
  achievementScore;
  badgesRank = -1;
  webID = 0;
  xp = 0;
  userType;
  figure = "";
  badges = [];
  selectedBadges = [];
  groupId = 0;
  groupName = "";
  groupBadgeId = "";
  carryItem = 0;
  userRoomId = 0;
  isSpectatorMode = false;
  realName = "";
  allowNameChange = false;
  amIOwner = false;
  amIAnyRoomController = false;
  myRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  canBeAskedAsFriend = false;
  canBeKicked = false;
  canBeBanned = false;
  canBeMuted = false;
  respectLeft = 0;
  respectReplenishesLeft = 0;
  isIgnored = false;
  isGuildRoom = false;
  canTrade = false;
  canTradeReason = 0;
  targetRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  isFriend = false;
  amIAnAmbassador = false;
  isBlocked;
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
