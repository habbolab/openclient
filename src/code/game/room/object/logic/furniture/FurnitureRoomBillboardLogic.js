var FurnitureRoomBillboardLogic = class extends FurnitureRoomBrandingLogic {
  static {
    __name(this, "FurnitureRoomBillboardLogic");
  }
  constructor() {
    super();
    this._hasClickUrl = true;
  }
  getAdClickUrl(roomObjectModelController) {
    return roomObjectModelController.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  handleAdClick(objectId, objectType, clickUrl) {
    if (clickUrl.startsWith("http")) {
      HabboWebTools.openWebPage(clickUrl);
      return;
    }
    if (this.eventDispatcher != null && this.object != null) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectRoomAdEvent(RoomObjectRoomAdEvent.ROOM_AD_FURNI_CLICK, this.object, "", clickUrl),
      );
    }
  }
};
