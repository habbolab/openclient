var FurnitureGuildCustomizedLogic = class FurnitureGuildCustomizedLogic extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureGuildCustomizedLogic");
  }
  static GUILD_ID_STUFFDATA_KEY = 1;
  static BADGE_CODE_STUFFDATA_KEY = 2;
  static COLOR_1_STUFFDATA_KEY = 3;
  static COLOR_2_STUFFDATA_KEY = 4;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectBadgeAssetEvent.LOAD_BADGE,
      RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU,
      RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU,
    ]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let stringArrayStuffData = dataUpdateMessage?.data instanceof StringArrayStuffData ? dataUpdateMessage.data : null;
    if (stringArrayStuffData != null) {
      this.updateGuildId(stringArrayStuffData.getValue(FurnitureGuildCustomizedLogic.GUILD_ID_STUFFDATA_KEY));
      this.updateGuildBadge(stringArrayStuffData.getValue(FurnitureGuildCustomizedLogic.BADGE_CODE_STUFFDATA_KEY));
      this.updateGuildColors(
        stringArrayStuffData.getValue(FurnitureGuildCustomizedLogic.COLOR_1_STUFFDATA_KEY),
        stringArrayStuffData.getValue(FurnitureGuildCustomizedLogic.COLOR_2_STUFFDATA_KEY),
      );
    }
    let badgeUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectGroupBadgeUpdateMessage ? roomObjectUpdateMessage : null;
    if (badgeUpdateMessage != null && badgeUpdateMessage.assetName !== "loading_icon" && this.object != null) {
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_BADGE_ASSET_NAME, badgeUpdateMessage.assetName);
      this.update(getTimer());
    }
    let selectedMessage = roomObjectUpdateMessage instanceof RoomObjectSelectedMessage ? roomObjectUpdateMessage : null;
    if (selectedMessage != null && !selectedMessage.selected && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CLOSE_FURNI_CONTEXT_MENU, this.object),
      );
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.CLICK) {
        this.openContextMenu();
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  openContextMenu() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.GUILD_FURNI_CONTEXT_MENU, this.object),
      );
    }
  }
  updateGuildId(guildId) {
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_GUILD_ID, Number.parseInt(guildId, 10));
  }
  updateGuildColors(color1, secondColor) {
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_1, Number.parseInt(color1, 16));
    this.object
      ?.getModelController()
      ?.setNumber(RoomObjectVariableEnum.FURNITURE_GUILD_CUSTOMIZED_COLOR_2, Number.parseInt(secondColor, 16));
  }
  updateGuildBadge(badgeCode) {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectBadgeAssetEvent(RoomObjectBadgeAssetEvent.LOAD_BADGE, this.object, badgeCode, true),
      );
    }
  }
};
