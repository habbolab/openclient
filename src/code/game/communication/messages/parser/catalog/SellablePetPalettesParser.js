var SellablePetPalettesParser = class {
  static {
    __name(this, "SellablePetPalettesParser");
  }
  productCode = "";
  _sellablePalettes = [];
  get sellablePalettes() {
    return this._sellablePalettes.slice();
  }
  flush() {
    this.productCode = "";
    this._sellablePalettes = [];
    return true;
  }
  parse(wrapper) {
    this.productCode = wrapper.readString();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._sellablePalettes.push(new SellablePetPaletteData(wrapper));
    return true;
  }
};
