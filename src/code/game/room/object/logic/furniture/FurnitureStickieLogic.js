var FurnitureStickieLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureStickieLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.STICKIE,
      RoomObjectFurnitureActionEvent.STICKIE,
    ]);
  }
  initialize(e) {
    super.initialize(e);
    this.setColorIndexFromItemData();
    this.object?.getModelController()?.setString(RoomObjectVariableEnum.FURNITURE_IS_STICKIE, "");
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (e instanceof RoomObjectItemDataUpdateMessage && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.STICKIE, this.object),
      );
    }
    this.setColorIndexFromItemData();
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
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.STICKIE, this.object),
      );
    }
  }
  setColorIndexFromItemData() {
    if (this.object == null) return;
    let e = this.object.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    let r = ["9CCEFF", "FF9CFF", "9CFF9C", "FFFF33", "FFFFFF", "FF9C9C", "FFCC66", "9CFFFF"].indexOf(e);
    if (r < 0) {
      r = 3;
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, r + 1);
  }
};
