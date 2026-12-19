var WiredCategoryOption = class {
  static {
    __name(this, "WiredCategoryOption");
  }
  code;
  name;
  constructor(e) {
    this.code = e.readInteger();
    this.name = e.readString();
  }
};
