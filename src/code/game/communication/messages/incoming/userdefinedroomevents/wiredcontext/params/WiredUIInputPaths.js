var WiredUIInputPaths = class {
  static {
    __name(this, "WiredUIInputPaths");
  }
  paths = [];
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.paths.push(wrapper.readString());
  }
};
