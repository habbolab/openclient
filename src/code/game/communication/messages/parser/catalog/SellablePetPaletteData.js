var SellablePetPaletteData = class {
  static {
    __name(this, "SellablePetPaletteData");
  }
  type;
  breedId;
  paletteId;
  sellable;
  rare;
  constructor(e) {
    this.type = e.readInteger();
    this.breedId = e.readInteger();
    this.paletteId = e.readInteger();
    this.sellable = e.readBoolean();
    this.rare = e.readBoolean();
  }
};
