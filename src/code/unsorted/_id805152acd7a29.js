var _id805152acd7a29 = class {
  static {
    __name(this, "_id805152acd7a29");
  }
  furniId = 0;
  errorCode = 0;
  flush() {
    this.furniId = 0;
    this.errorCode = 0;
    return true;
  }
  parse(e) {
    this.furniId = e.readInteger();
    this.errorCode = e.readInteger();
    return true;
  }
};
