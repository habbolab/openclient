var WardrobeMessageParser = class {
  static {
    __name(this, "WardrobeMessageParser");
  }
  state = 0;
  outfits = [];
  flush() {
    this.state = 0;
    this.outfits = [];
    return true;
  }
  parse(e) {
    this.state = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.outfits.push(new OutfitData(e));
    return true;
  }
};
