var SellablePetPaletteData = class {
  static {
    __name(this, "SellablePetPaletteData");
  }
  type;
  breedId;
  paletteId;
  sellable;
  rare;
  constructor(wrapper) {
    this.type = wrapper.readInteger();
    this.breedId = wrapper.readInteger();
    this.paletteId = wrapper.readInteger();
    this.sellable = wrapper.readBoolean();
    this.rare = wrapper.readBoolean();
  }
};
