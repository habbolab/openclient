var FigureUpdateParser = class {
  static {
    __name(this, "FigureUpdateParser");
  }
  figure = "";
  gender = "";
  flush() {
    this.figure = "";
    this.gender = "";
    return true;
  }
  parse(wrapper) {
    this.figure = wrapper.readString();
    this.gender = wrapper.readString();
    if (this.gender) {
      this.gender = this.gender.toUpperCase();
    }
    return true;
  }
};
