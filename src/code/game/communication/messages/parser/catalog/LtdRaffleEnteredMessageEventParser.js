var LtdRaffleEnteredMessageEventParser = class {
  static {
    __name(this, "LtdRaffleEnteredMessageEventParser");
  }
  className = null;
  flush() {
    this.className = null;
    return true;
  }
  parse(wrapper) {
    this.className = wrapper.readString();
    return true;
  }
};
