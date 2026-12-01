var FurnitureCustomStackHeightLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureCustomStackHeightLogic");
  }
  get widget() {
    return RoomWidgetEnum.CUSTOM_STACK_HEIGHT;
  }
  initialize(e) {
    super.initialize(e);
    this.object?.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE, 1);
  }
};
