var SnowWarGameTokensMessageParser = class {
  static {
    __name(this, "SnowWarGameTokensMessageParser");
  }
  offers = [];
  flush() {
    this.offers = [];
    return true;
  }
  parse(wrapper) {
    this.offers = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.offers.push(new SnowWarGameTokenOffer(wrapper));
    return true;
  }
};
