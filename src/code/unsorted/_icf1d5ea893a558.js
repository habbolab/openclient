var _icf1d5ea893a558 = class {
  static {
    __name(this, "_icf1d5ea893a558");
  }
  furniId = 0;
  flush() {
    this.furniId = 0;
    return true;
  }
  parse(e) {
    this.furniId = e.readInteger();
    return true;
  }
};
