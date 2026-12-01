var GameObjectsData = class {
  static {
    __name(this, "GameObjectsData");
  }
  _gameObjects = [];
  constructor(e) {
    this.parse(e);
  }
  get gameObjects() {
    return this._gameObjects;
  }
  parse(e) {
    let t = e.readInteger();
    this._gameObjects = [];
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = SnowWarGameObjectData.create(a, s);
      o?.parse(e);
      if (o) {
        this._gameObjects.push(o);
      }
    }
  }
};
