var FurniturePurchasableClothingLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurniturePurchasableClothingLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.PURCHASABLE_CLOTHING;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
    ]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(
          RoomObjectWidgetRequestEvent.PURCHASABLE_CLOTHING_CONFIRMATION_DIALOG,
          this.object,
        ),
      );
    }
  }
};
