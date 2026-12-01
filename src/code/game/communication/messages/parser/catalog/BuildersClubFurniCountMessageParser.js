var BuildersClubFurniCountMessageParser = class {
  static {
    __name(this, "BuildersClubFurniCountMessageParser");
  }
  furniCount = 0;
  flush() {
    return true;
  }
  parse(e) {
    this.furniCount = e.readInteger();
    return true;
  }
};
