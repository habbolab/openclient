var BadgePartData = class {
  static {
    __name(this, "BadgePartData");
  }
  id;
  fileName;
  maskFileName;
  constructor(e) {
    this.id = e.readInteger();
    this.fileName = e.readString();
    this.maskFileName = e.readString();
  }
};
