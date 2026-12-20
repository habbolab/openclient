var RoomWidgetRentableBotInfoUpdateEvent = class RoomWidgetRentableBotInfoUpdateEvent extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetRentableBotInfoUpdateEvent");
  }
  static DEFAULT_BOT_BADGE_ID = "RENTABLE_BOT";
  static RENTABLE_BOT = "RWRBIUE_RENTABLE_BOT";
  name = "";
  motto = "";
  webID = 0;
  figure = "";
  badges = [];
  carryItem = 0;
  userRoomId = 0;
  ownerId;
  ownerName;
  amIOwner = false;
  amIAnyRoomController = false;
  myRoomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  botSkills;
  constructor(bubbles = false, cancelable = false) {
    super(RoomWidgetRentableBotInfoUpdateEvent.RENTABLE_BOT, bubbles, cancelable);
  }
};
