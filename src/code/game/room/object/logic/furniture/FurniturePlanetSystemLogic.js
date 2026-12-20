var FurniturePlanetSystemLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurniturePlanetSystemLogic");
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let planetSystem = xml.child("planetsystem");
    if (planetSystem.length() !== 0) {
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_PLANETSYSTEM_DATA, String(planetSystem));
    }
  }
};
