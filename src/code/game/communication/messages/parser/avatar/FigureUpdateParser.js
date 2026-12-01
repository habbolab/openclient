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
  parse(e) {
    this.figure = e.readString();
    this.gender = e.readString();
    if (this.gender) {
      this.gender = this.gender.toUpperCase();
    }
    return true;
  }
};
