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
  parse(wrapper) {
    this.state = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.outfits.push(new OutfitData(wrapper));
    return true;
  }
};
