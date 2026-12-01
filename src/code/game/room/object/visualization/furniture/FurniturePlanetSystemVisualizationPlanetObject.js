var FurniturePlanetSystemVisualizationPlanetObject = class FurniturePlanetSystemVisualizationPlanetObject {
  constructor(e, t, r, a, s, o) {
    this._name = e;
    this._index = t;
    this._radius = r;
    this._height = o;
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
  update(e, t, r) {
    this._position += this._velocity / FurniturePlanetSystemVisualizationPlanetObject.SYSTEM_TEMPO;
    e[this._index] = this.getPositionVector(t, r);
    for (let a of this._children) a.update(e, this._positionVector, r);
  }
  getPositionVector(e, t) {
    let r = this._radius * Math.cos(this._position + this._positionOffset);
    let a = this._radius * Math.sin(this._position + this._positionOffset);
    this._positionVector.x = (r - a) * (t / 2);
    this._positionVector.y = (a + r) * (t / 2) * 0.5 - this._height * (t / 2);
    this._positionVector.z = -Math.trunc(4 * (r + a) - 0.7);
    if (e != null) {
      this._positionVector.add(e);
    }
    return this._positionVector;
  }
  addChild(e) {
    if (!this._children.includes(e)) {
      this._children.push(e);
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
