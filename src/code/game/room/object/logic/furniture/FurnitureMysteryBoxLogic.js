var FurnitureMysteryBoxLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureMysteryBoxLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.MYSTERY_BOX;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.MYSTERYBOX_OPEN_DIALOG, this.object),
      );
    }
  }
};
