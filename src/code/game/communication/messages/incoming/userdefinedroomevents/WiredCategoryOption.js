var WiredCategoryOption = class {
  static {
    __name(this, "WiredCategoryOption");
  }
  code;
  name;
  constructor(wrapper) {
    this.code = wrapper.readInteger();
    this.name = wrapper.readString();
  }
};
