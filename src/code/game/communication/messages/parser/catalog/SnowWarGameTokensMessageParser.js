var SnowWarGameTokensMessageParser = class {
  static {
    __name(this, "SnowWarGameTokensMessageParser");
  }
  offers = [];
  flush() {
    this.offers = [];
    return true;
  }
  parse(e) {
    this.offers = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.offers.push(new SnowWarGameTokenOffer(e));
    return true;
  }
};
