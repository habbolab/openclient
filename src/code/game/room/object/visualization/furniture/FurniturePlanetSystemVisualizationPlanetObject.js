var FurniturePlanetSystemVisualizationPlanetObject = class FurniturePlanetSystemVisualizationPlanetObject {
  constructor(name, index, radius, arcSpeed, arcOffset, height) {
    this._name = name;
    this._index = index;
    this._radius = radius;
    this._height = height;
    this._velocity = (arcSpeed * Math.PI * 2) / 360;
    this._positionOffset = (arcOffset * Math.PI * 2) / 360;
  }
  static {
    __name(this, "FurniturePlanetSystemVisualizationPlanetObject");
  }
  static SYSTEM_TEMPO = 30;
  _position = 0;
  _positionVector = new Vector3d(0, 0, 0);
  _children = [];
  _velocity;
  _positionOffset;
  get name() {
    return this._name;
  }
  dispose() {
    for (; this._children.length > 0;) this._children.shift()?.dispose();
  }
  update(offsets, vector3d, scale) {
    this._position += this._velocity / FurniturePlanetSystemVisualizationPlanetObject.SYSTEM_TEMPO;
    offsets[this._index] = this.getPositionVector(vector3d, scale);
    for (let child of this._children) child.update(offsets, this._positionVector, scale);
  }
  getPositionVector(vector3d, scale) {
    let cosine = this._radius * Math.cos(this._position + this._positionOffset);
    let sine = this._radius * Math.sin(this._position + this._positionOffset);
    this._positionVector.x = (cosine - sine) * (scale / 2);
    this._positionVector.y = (sine + cosine) * (scale / 2) * 0.5 - this._height * (scale / 2);
    this._positionVector.z = -Math.trunc(4 * (cosine + sine) - 0.7);
    if (vector3d != null) {
      this._positionVector.add(vector3d);
    }
    return this._positionVector;
  }
  addChild(furniturePlanetSystemVisualizationPlanetObject) {
    if (!this._children.includes(furniturePlanetSystemVisualizationPlanetObject)) {
      this._children.push(furniturePlanetSystemVisualizationPlanetObject);
    }
  }
  hasChild(name) {
    for (let child of this._children) if (child.name === name || child.hasChild(name)) return true;
    return false;
  }
  getChild(name) {
    for (let child of this._children) {
      if (child.name === name) return child;
      if (child.hasChild(name)) return child.getChild(name);
    }
    return null;
  }
};
