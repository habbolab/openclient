var FurnitureCraftingGizmoLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCraftingGizmoLogic");
  }
  get widget() {
    return RoomWidgetEnum.CRAFTING;
  }
  setAnimationState(e) {
    if (this.object != null) {
      this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, e, false);
    }
  }
};
