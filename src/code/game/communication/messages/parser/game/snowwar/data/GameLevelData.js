var GameLevelData = class {
  static {
    __name(this, "GameLevelData");
  }
  _width = 0;
  _height = 0;
  _heightMap = "";
  _fuseObjects = [];
  constructor(e) {
    this.parse(e);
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
  parse(e) {
    this._width = e.readInteger();
    this._height = e.readInteger();
    this._heightMap = e.readString();
    let t = e.readInteger();
    this._fuseObjects = [];
    for (let r = 0; r < t; r++) {
      let a = new FuseObjectData();
      a.parse(e);
      this._fuseObjects.push(a);
    }
  }
};
