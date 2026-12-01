var ArgumentError = class extends Error {
  static {
    __name(this, "ArgumentError");
  }
  constructor(e = "") {
    super(e);
    this.name = "ArgumentError";
  }
  get errorID() {
    return 0;
  }
};
