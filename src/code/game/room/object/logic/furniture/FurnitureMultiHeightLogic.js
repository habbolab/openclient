var FurnitureMultiHeightLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureMultiHeightLogic");
  }
  initialize(xml) {
    super.initialize(xml);
    this.object?.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_IS_VARIABLE_HEIGHT, 1, true);
  }
};
