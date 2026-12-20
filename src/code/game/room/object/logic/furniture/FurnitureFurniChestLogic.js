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
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let r = t?.data instanceof MapStuffData ? t.data : null;
    if (t != null && r != null && this.object != null) {
      let s = r.getValue(FurnitureFurniChestLogic.VISUALS_KEY) ?? "";
      if (t.state % 2 !== 1) {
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
    let a = roomObjectUpdateMessage instanceof RoomObjectFurniIconUpdateMessage ? roomObjectUpdateMessage : null;
    if (a != null && a.assetName !== FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER && this.object != null) {
      let s = FurnitureFurniChestLogic.itemTypeToString(a.wallItem, a.typeId, a.extra);
      if (
        this._assetNamesForVisuals.hasKey(s) &&
        this._assetNamesForVisuals.getValue(s) === FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER
      ) {
        this._assetNamesForVisuals.replace(s, a.assetName);
        this.object
          .getModelController()
          .setString(RoomObjectVariableEnum.FURNITURE_FURNI_CHEST_SHOWN_ASSET_NAMES, this.shownAssetsString);
        this.update(getTimer());
      }
    }
  }
  onVisualsChange() {
    this._assetNamesForVisuals = new HabboMap();
    for (let e of this._visualsData.split(";")) {
      if (e === "") continue;
      this._assetNamesForVisuals.add(e, FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER);
      let t = FurnitureFurniChestLogic.stringToItemType(e);
      if (this.eventDispatcher != null && this.object != null) {
        this.eventDispatcher.dispatchEvent?.(
          new RoomObjectFurniIconAssetEvent(
            RoomObjectFurniIconAssetEvent.LOAD_FURNI_ICON,
            this.object,
            t.isWallItem,
            t.typeId,
            t.extra,
          ),
        );
      }
    }
  }
  get shownAssetsString() {
    let e = [];
    for (let t of this._visualsData.split(";"))
      if (t !== "") {
        e.push(this._assetNamesForVisuals.getValue(t) ?? FurnitureFurniChestLogic.LOADING_ICON_PLACEHOLDER);
      }
    return e.join(",");
  }
  static itemTypeToString(e, t, r) {
    return r !== "" ? `${e},${t},${r}` : `${e},${t}`;
  }
  static stringToItemType(e) {
    let t = e.split(",");
    return { isWallItem: t[0] === "true", typeId: Number.parseInt(t[1] ?? "0", 10), extra: t[2] ?? "" };
  }
};
