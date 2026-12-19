var WiredUIInputPaths = class {
  static {
    __name(this, "WiredUIInputPaths");
  }
  paths = [];
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.paths.push(e.readString());
  }
};
