var FurnitureCustomStackHeightLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureCustomStackHeightLogic");
  }
  get widget() {
    return RoomWidgetEnum.CUSTOM_STACK_HEIGHT;
  }
  initialize(xml) {
    super.initialize(xml);
    this.object?.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_ALWAYS_STACKABLE, 1);
  }
};
