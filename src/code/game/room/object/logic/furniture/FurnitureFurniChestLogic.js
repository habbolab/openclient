var FurnitureFurniChestLogic = class FurnitureFurniChestLogic extends FurnitureChestLogic {
  static {
    __name(this, "FurnitureFurniChestLogic");
  }
  static LOADING_ICON_PLACEHOLDER = "loading_icon";
  static VISUALS_KEY = "visuals";
  _visualsData = "";
  _assetNamesForVisuals = new HabboMap();
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let mapData = dataUpdateMessage?.data instanceof MapStuffData ? dataUpdateMessage.data : null;
    if (dataUpdateMessage != null && mapData != null && this.object != null) {
      let s = mapData.getValue(FurnitureFurniChestLogic.VISUALS_KEY) ?? "";
      if (dataUpdateMessage.state % 2 !== 1) {
        s = "";
      }
      if (s !== this._visualsData) {
        this._visualsData = s;
        this.onVisualsChange();
        this.object
          .getModelController()
          .setString(RoomObjectVariableEnum.FURNITURE_FURNI_CHEST_SHOWN_ASSET_NAMES, this.shownAssetsString);
        this.update(getTimer());
      }
    }
    let iconUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectFurniIconUpdateMessage ? roomObjectUpdateMessage : null;
    if (
      iconUpdateMessage != null &&
      iconUpdateMessage.assetName !== FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER &&
      this.object != null
    ) {
      let s = FurnitureFurniChestLogic.itemTypeToString(
        iconUpdateMessage.wallItem,
        iconUpdateMessage.typeId,
        iconUpdateMessage.extra,
      );
      if (
        this._assetNamesForVisuals.hasKey(s) &&
        this._assetNamesForVisuals.getValue(s) === FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER
      ) {
        this._assetNamesForVisuals.replace(s, iconUpdateMessage.assetName);
        this.object
          .getModelController()
          .setString(RoomObjectVariableEnum.FURNITURE_FURNI_CHEST_SHOWN_ASSET_NAMES, this.shownAssetsString);
        this.update(getTimer());
      }
    }
  }
  onVisualsChange() {
    this._assetNamesForVisuals = new HabboMap();
    for (let visual of this._visualsData.split(";")) {
      if (visual === "") continue;
      this._assetNamesForVisuals.add(visual, FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER);
      let itemType = FurnitureFurniChestLogic.stringToItemType(visual);
      if (this.eventDispatcher != null && this.object != null) {
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectFurniIconAssetEvent(
            RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON,
            this.object,
            itemType.isWallItem,
            itemType.typeId,
            itemType.extra,
          ),
        );
      }
    }
  }
  get shownAssetsString() {
    let assetNames = [];
    for (let visualKey of this._visualsData.split(";"))
      if (visualKey !== "") {
        assetNames.push(
          this._assetNamesForVisuals.getValue(visualKey) ?? FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER,
        );
      }
    return assetNames.join(",");
  }
  static itemTypeToString(isWallItem, typeId, extra) {
    return extra !== "" ? `${isWallItem},${typeId},${extra}` : `${isWallItem},${typeId}`;
  }
  static stringToItemType(value) {
    let parts = value.split(",");
    return { isWallItem: parts[0] === "true", typeId: Number.parseInt(parts[1] ?? "0", 10), extra: parts[2] ?? "" };
  }
};
