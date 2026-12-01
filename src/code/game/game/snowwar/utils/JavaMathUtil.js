var JavaMathUtil = class {
  static {
    __name(this, "JavaMathUtil");
  }
  static javaDiv(e) {
    return e >= 0 ? Math.floor(e) : Math.ceil(e);
  }
};
