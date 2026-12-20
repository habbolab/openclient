var JavaMathUtil = class {
  static {
    __name(this, "JavaMathUtil");
  }
  static javaDiv(value) {
    return value >= 0 ? Math.floor(value) : Math.ceil(value);
  }
};
