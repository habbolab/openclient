var WiredUIOption = class WiredUIOption {
  static {
    __name(this, "WiredUIOption");
  }
  constructor(e = "", text = "") {
    this.id = e;
    this.text = text;
  }
  clone() {
    return new WiredUIOption(this.id, this.text);
  }
};
