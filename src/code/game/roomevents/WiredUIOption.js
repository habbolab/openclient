var WiredUIOption = class WiredUIOption {
  static {
    __name(this, "WiredUIOption");
  }
  constructor(e = "", t = "") {
    this.id = e;
    this.text = t;
  }
  clone() {
    return new WiredUIOption(this.id, this.text);
  }
};
