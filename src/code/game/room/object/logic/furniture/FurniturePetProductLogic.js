var FurniturePetProductLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurniturePetProductLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU]);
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
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      this.object
        .getModelController()
        .setString(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_PRODUCT,
        );
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.PET_PRODUCT_MENU, this.object),
      );
    }
  }
};
