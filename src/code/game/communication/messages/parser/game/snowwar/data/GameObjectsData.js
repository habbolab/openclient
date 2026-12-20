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
      let objectType = wrapper.readInteger();
      let objectId = wrapper.readInteger();
      let gameObject = SnowWarGameObjectData.create(objectType, objectId);
      gameObject?.parse(wrapper);
      if (gameObject) {
        this._gameObjects.push(gameObject);
      }
    }
  }
};
