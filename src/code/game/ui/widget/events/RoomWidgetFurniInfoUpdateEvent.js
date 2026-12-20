var RoomWidgetFurniInfoUpdateEvent = class extends RoomWidgetUpdateEvent {
  static {
    __name(this, "RoomWidgetFurniInfoUpdateEvent");
  }
  static FURNI = "RWFIUE_FURNI";
  id = 0;
  category = 0;
  name = "";
  description = "";
  image = null;
  classId = 0;
  isWallItem = false;
  isStickie = false;
  isRoomOwner = false;
  roomControllerLevel = RoomControllerLevelEnum.NOT_CONTROLLER;
  isAnyRoomController = false;
  expiration = -1;
  purchaseOfferId = -1;
  extraParam = "";
  isOwner = false;
  stuffData = null;
  groupId = 0;
  ownerId = 0;
  ownerName = "";
  usagePolicy = 0;
  rentOfferId = -1;
  purchaseCouldBeUsedForBuyout;
  rentCouldBeUsedForBuyout;
  availableForBuildersClub;
  isNft;
  bcOfferId = -1;
  tradeable;
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
