var BuildersClubFurniCountMessageParser = class {
  static {
    __name(this, "BuildersClubFurniCountMessageParser");
  }
  furniCount = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.furniCount = wrapper.readInteger();
    return true;
  }
};
