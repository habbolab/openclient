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
  parse(e) {
    this.productCode = e.readString();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._sellablePalettes.push(new SellablePetPaletteData(e));
    return true;
  }
};
