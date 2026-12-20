var FurnitureBadgeDisplayLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureBadgeDisplayLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectBadgeAssetEvent.LOAD_BADGE,
      RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING,
    ]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataMessage = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let stringArrayData = dataMessage?.data instanceof StringArrayStuffData ? dataMessage.data : null;
    if (stringArrayData != null) {
      this.updateBadge(stringArrayData.getValue(1));
    }
    let groupBadgeMessage =
      roomObjectUpdateMessage instanceof RoomObjectGroupBadgeUpdateMessage ? roomObjectUpdateMessage : null;
    if (groupBadgeMessage != null && groupBadgeMessage.assetName !== "loading_icon" && this.object != null) {
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_BADGE_ASSET_NAME, groupBadgeMessage.assetName);
      this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS, 1);
      this.update(getTimer());
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING, this.object),
      );
    }
  }
  updateBadge(badgeId) {
    if (badgeId !== "" && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectBadgeAssetEvent(RoomObjectBadgeAssetEvent.LOAD_BADGE, this.object, badgeId, false),
      );
    }
  }
};
