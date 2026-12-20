var FurniturePlanetSystemVisualizationPlanetObject = class FurniturePlanetSystemVisualizationPlanetObject {
  constructor(name, index, radius, a, s, height) {
    this._name = name;
    this._index = index;
    this._radius = radius;
    this._height = height;
    this._velocity = (a * Math.PI * 2) / 360;
    this._positionOffset = (s * Math.PI * 2) / 360;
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
  update(e, vector3d, r) {
    this._position += this._velocity / FurniturePlanetSystemVisualizationPlanetObject.SYSTEM_TEMPO;
    e[this._index] = this.getPositionVector(vector3d, r);
    for (let a of this._children) a.update(e, this._positionVector, r);
  }
  getPositionVector(vector3d, t) {
    let r = this._radius * Math.cos(this._position + this._positionOffset);
    let a = this._radius * Math.sin(this._position + this._positionOffset);
    this._positionVector.x = (r - a) * (t / 2);
    this._positionVector.y = (a + r) * (t / 2) * 0.5 - this._height * (t / 2);
    this._positionVector.z = -Math.trunc(4 * (r + a) - 0.7);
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
  hasChild(e) {
    for (let t of this._children) if (t.name === e || t.hasChild(e)) return true;
    return false;
  }
  getChild(e) {
    for (let t of this._children) {
      if (t.name === e) return t;
      if (t.hasChild(e)) return t.getChild(e);
    }
    return null;
  }
};
