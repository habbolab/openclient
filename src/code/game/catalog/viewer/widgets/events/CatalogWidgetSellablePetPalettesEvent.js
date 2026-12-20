var CatalogWidgetSellablePetPalettesEvent = class extends CatalogWidgetEvent {
  constructor(productCode, sellablePalettes, a = false, s = false) {
    super(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, a, s);
    this._productCode = productCode;
    this._sellablePalettes = sellablePalettes;
  }
  static {
    __name(this, "CatalogWidgetSellablePetPalettesEvent");
  }
  get productCode() {
    return this._productCode;
  }
  get sellablePalettes() {
    return this._sellablePalettes;
  }
};
