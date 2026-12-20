var BadgePartData = class {
  static {
    __name(this, "BadgePartData");
  }
  id;
  fileName;
  maskFileName;
  constructor(wrapper) {
    this.id = wrapper.readInteger();
    this.fileName = wrapper.readString();
    this.maskFileName = wrapper.readString();
  }
};
