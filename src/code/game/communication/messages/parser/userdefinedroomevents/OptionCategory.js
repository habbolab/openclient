var OptionCategory = class {
  static {
    __name(this, "OptionCategory");
  }
  key;
  className;
  options = [];
  constructor(wrapper) {
    this.key = wrapper.readString();
    this.className = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.options.push(new WiredCategoryOption(wrapper));
  }
};
