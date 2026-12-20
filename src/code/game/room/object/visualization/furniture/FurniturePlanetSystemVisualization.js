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
  updateAnimation(e) {
    if (this._rootPlanets == null && this.spriteCount > 0 && !this.readDefinition()) return 0;
    if (this._rootPlanets != null) {
      for (let a of this._rootPlanets) a.update(this._offsetArray, this._rootPosition, e);
      let t = super.updateAnimation(e);
      let r = this._offsetArray.length < 31 ? this._offsetArray.length : 31;
      for (let i = 0; i < r; i++) t |= 1 << i;
      return t;
    }
    return 0;
  }
  getSpriteXOffset(e, t, r) {
    return r < this._offsetArray.length ? (this._offsetArray[r]?.x ?? 0) : super.getSpriteXOffset(e, t, r);
  }
  getSpriteYOffset(e, t, r) {
    return r < this._offsetArray.length ? (this._offsetArray[r]?.y ?? 0) : super.getSpriteYOffset(e, t, r);
  }
  getSpriteZOffset(e, t, r) {
    return r < this._offsetArray.length ? (this._offsetArray[r]?.z ?? 0) : super.getSpriteZOffset(e, t, r);
  }
  readDefinition() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_PLANETSYSTEM_DATA) ?? "";
    if (string.length === 0) return false;
    let r = xmlFactory(string).children().toArray();
    this._rootPlanets = [];
    for (let i = 0; i < r.length; i++) {
      let s = r[i];
      this.addPlanet(
        String(s.attribute("name")),
        i,
        String(s.attribute("parent")),
        Number(s.attribute("radius")),
        Number(s.attribute("arcspeed")),
        Number(s.attribute("arcoffset")),
        Number(s.attribute("height")),
      );
    }
    return true;
  }
  addPlanet(e, t, r, a, s, o, d) {
    if (this._rootPlanets == null) return;
    let furniturePlanetSystemVisualizationPlanetObject = new FurniturePlanetSystemVisualizationPlanetObject(
      e,
      t,
      a,
      s,
      o,
      d,
    );
    let planet = this.getPlanet(r);
    if (planet != null) {
      planet.addChild(furniturePlanetSystemVisualizationPlanetObject);
    } else {
      this._rootPlanets.push(furniturePlanetSystemVisualizationPlanetObject);
    }
  }
  getPlanet(e) {
    if (this._rootPlanets == null) return null;
    for (let t of this._rootPlanets) {
      if (t.name === e) return t;
      if (t.hasChild(e)) return t.getChild(e);
    }
    return null;
  }
};
