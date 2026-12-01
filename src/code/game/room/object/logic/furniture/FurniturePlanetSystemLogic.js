var FurniturePlanetSystemLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurniturePlanetSystemLogic");
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("planetsystem");
    if (t.length() !== 0) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_PLANETSYSTEM_DATA, String(t));
    }
  }
};
