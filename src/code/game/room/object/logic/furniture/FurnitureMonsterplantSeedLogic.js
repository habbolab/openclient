var FurnitureMonsterplantSeedLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureMonsterplantSeedLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.MONSTERPLANT_SEED;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
    ]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(
          RoomObjectWidgetRequestEvent.MONSTERPLANT_SEED_PLANT_CONFIRMATION_DIALOG,
          this.object,
        ),
      );
    }
  }
};
