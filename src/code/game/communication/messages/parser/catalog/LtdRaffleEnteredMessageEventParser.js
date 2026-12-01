var LtdRaffleEnteredMessageEventParser = class {
  static {
    __name(this, "LtdRaffleEnteredMessageEventParser");
  }
  className = null;
  flush() {
    this.className = null;
    return true;
  }
  parse(e) {
    this.className = e.readString();
    return true;
  }
};
