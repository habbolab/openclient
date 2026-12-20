var GameObjectsData = class {
  static {
    __name(this, "GameObjectsData");
  }
  _gameObjects = [];
  constructor(wrapper) {
    this.parse(wrapper);
  }
  get gameObjects() {
    return this._gameObjects;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    this._gameObjects = [];
    for (let i = 0; i < count; i++) {
      let a = wrapper.readInteger();
      let s = wrapper.readInteger();
      let o = SnowWarGameObjectData.create(a, s);
      o?.parse(wrapper);
      if (o) {
        this._gameObjects.push(o);
      }
    }
  }
};
