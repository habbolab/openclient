var FurnitureEffectBoxLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureEffectBoxLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.EFFECT_BOX;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.EFFECTBOX_OPEN_DIALOG, this.object),
      );
    }
  }
};
