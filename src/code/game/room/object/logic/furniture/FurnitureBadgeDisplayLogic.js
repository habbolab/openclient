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
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    let r = t?.data instanceof StringArrayStuffData ? t.data : null;
    if (r != null) {
      this.updateBadge(r.getValue(1));
    }
    let a = e instanceof RoomObjectGroupBadgeUpdateMessage ? e : null;
    if (a != null && a.assetName !== "loading_icon" && this.object != null) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_BADGE_ASSET_NAME, a.assetName);
      this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_BADGE_IMAGE_STATUS, 1);
      this.update(getTimer());
    }
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(e, t);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.BADGE_DISPLAY_ENGRAVING, this.object),
      );
    }
  }
  updateBadge(e) {
    if (e !== "" && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectBadgeAssetEvent(RoomObjectBadgeAssetEvent.LOAD_BADGE, this.object, e, false),
      );
    }
  }
};
