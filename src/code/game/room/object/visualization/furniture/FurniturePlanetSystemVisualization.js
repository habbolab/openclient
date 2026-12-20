var FurniturePlanetSystemVisualization = class extends AnimatedFurnitureVisualization {
  static {
    __name(this, "FurniturePlanetSystemVisualization");
  }
  _rootPlanets = null;
  _offsetArray = [];
  _rootPosition = new Vector3d(0, 0, 0);
  dispose() {
    if (this._rootPlanets != null) for (; this._rootPlanets.length > 0;) this._rootPlanets.shift()?.dispose();
    this._rootPlanets = null;
    super.dispose();
  }
  updateAnimation(scale) {
    if (this._rootPlanets == null && this.spriteCount > 0 && !this.readDefinition()) return 0;
    if (this._rootPlanets != null) {
      for (let planet of this._rootPlanets) planet.update(this._offsetArray, this._rootPosition, scale);
      let result = super.updateAnimation(scale);
      let count = this._offsetArray.length < 31 ? this._offsetArray.length : 31;
      for (let i = 0; i < count; i++) result |= 1 << i;
      return result;
    }
    return 0;
  }
  getSpriteXOffset(scale, direction, layerId) {
    return layerId < this._offsetArray.length
      ? (this._offsetArray[layerId]?.x ?? 0)
      : super.getSpriteXOffset(scale, direction, layerId);
  }
  getSpriteYOffset(scale, direction, layerId) {
    return layerId < this._offsetArray.length
      ? (this._offsetArray[layerId]?.y ?? 0)
      : super.getSpriteYOffset(scale, direction, layerId);
  }
  getSpriteZOffset(scale, direction, layerId) {
    return layerId < this._offsetArray.length
      ? (this._offsetArray[layerId]?.z ?? 0)
      : super.getSpriteZOffset(scale, direction, layerId);
  }
  readDefinition() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_PLANETSYSTEM_DATA) ?? "";
    if (string.length === 0) return false;
    let children = xmlFactory(string).children().toArray();
    this._rootPlanets = [];
    for (let i = 0; i < children.length; i++) {
      let child = children[i];
      this.addPlanet(
        String(child.attribute("name")),
        i,
        String(child.attribute("parent")),
        Number(child.attribute("radius")),
        Number(child.attribute("arcspeed")),
        Number(child.attribute("arcoffset")),
        Number(child.attribute("height")),
      );
    }
    return true;
  }
  addPlanet(name, index, parentName, radius, arcSpeed, arcOffset, height) {
    if (this._rootPlanets == null) return;
    let furniturePlanetSystemVisualizationPlanetObject = new FurniturePlanetSystemVisualizationPlanetObject(
      name,
      index,
      radius,
      arcSpeed,
      arcOffset,
      height,
    );
    let planet = this.getPlanet(parentName);
    if (planet != null) {
      planet.addChild(furniturePlanetSystemVisualizationPlanetObject);
    } else {
      this._rootPlanets.push(furniturePlanetSystemVisualizationPlanetObject);
    }
  }
  getPlanet(name) {
    if (this._rootPlanets == null) return null;
    for (let planet of this._rootPlanets) {
      if (planet.name === name) return planet;
      if (planet.hasChild(name)) return planet.getChild(name);
    }
    return null;
  }
};
