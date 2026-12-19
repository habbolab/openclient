var OptionCategory = class {
  static {
    __name(this, "OptionCategory");
  }
  key;
  className;
  options = [];
  constructor(e) {
    this.key = e.readString();
    this.className = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.options.push(new WiredCategoryOption(e));
  }
};
