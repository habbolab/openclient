var FurnitureMysteryTrophyLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureMysteryTrophyLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.MYSTERY_TROPHY;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.MYSTERYTROPHY_OPEN_DIALOG, this.object),
      );
    }
  }
};
