var GameLevelData = class {
  static {
    __name(this, "GameLevelData");
  }
  _width = 0;
  _height = 0;
  _heightMap = "";
  _fuseObjects = [];
  constructor(wrapper) {
    this.parse(wrapper);
  }
  get width() {
    return this._width;
  }
  get height() {
    return this._height;
  }
  get heightMap() {
    return this._heightMap;
  }
  get fuseObjects() {
    return this._fuseObjects;
  }
  parse(wrapper) {
    this._width = wrapper.readInteger();
    this._height = wrapper.readInteger();
    this._heightMap = wrapper.readString();
    let count = wrapper.readInteger();
    this._fuseObjects = [];
    for (let i = 0; i < count; i++) {
      let fuseObjectData = new FuseObjectData();
      fuseObjectData.parse(wrapper);
      this._fuseObjects.push(fuseObjectData);
    }
  }
};
