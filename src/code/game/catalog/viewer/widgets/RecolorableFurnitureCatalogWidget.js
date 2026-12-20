var RecolorableFurnitureCatalogWidget = class RecolorableFurnitureCatalogWidget extends CatalogWidget {
  static {
    __name(this, "RecolorableFurnitureCatalogWidget");
  }
  static PAGE_LAYOUT = "recolorable_furniture";
  _colors = [];
  _palette = null;
  _paletteEvents = null;
  _offer = null;
  _color = 16777215;
  init() {
    return super.init()
      ? ((this._paletteEvents = new EventDispatcher()),
        (this._palette = new ColourGridCatalogWidget(this.paletteContainer)),
        (this._palette.page = this.page),
        (this._palette.events = this._paletteEvents),
        this._palette.init(),
        this._paletteEvents.addEventListener(CatalogWidgetEventEnum.COLOUR_INDEX, this.onPaletteColor),
        this.events.addEventListener(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onOfferSelected),
        this.events.addEventListener(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized),
        true)
      : false;
  }
  onWidgetsInitialized = __name((event) => {
    if (this.page.offers.length > 0) {
      this.page.selectOffer(this.page.offers[0].offerId);
    }
  }, "onWidgetsInitialized");
  onPaletteColor = __name((event) => {
    this.applyColor(this._colors[event.index]);
  }, "onPaletteColor");
  onOfferSelected = __name((event) => {
    this._offer = event.offer;
    let product = this._offer.product;
    this._colors =
      product != null && product.furnitureData != null
        ? RecolorableFurniturePalette.getColors(
            this.page.viewer.catalog.context.configuration,
            product.furnitureData.className,
          )
        : [];
    this._paletteEvents.dispatchEvent(
      new CatalogWidgetColoursEvent(this._colors, "ctlg_clr_27x22_1", "ctlg_clr_27x22_2", "ctlg_clr_27x22_3"),
    );
    if (this._colors.length === 0) {
      this.events.dispatchEvent(new SetRoomPreviewerStuffDataEvent(null));
      return;
    }
    this.applyColor(this._colors.indexOf(this._color) >= 0 ? this._color : this._colors[0]);
  }, "onOfferSelected");
  applyColor(color) {
    this._color = color >>> 0;
    for (let i = 0; i < this.paletteGrid.numGridItems; i++) {
      let gridItem = this.paletteGrid.getGridItemAt(i);
      gridItem.findChildByName("chosen").visible = this._colors[i] === this._color;
    }
    let colorString = [(this._color >> 16) & 255, (this._color >> 8) & 255, this._color & 255].join(",");
    for (let offer of this.page.offers) {
      let product = offer.product;
      if (product == null || product.furnitureData == null) continue;
      let colors = RecolorableFurniturePalette.getColors(
        this.page.viewer.catalog.context.configuration,
        product.furnitureData.className,
      );
      if (colors.length > 0) {
        let offerColor = colors.indexOf(this._color) >= 0 ? this._color : colors[0];
        product.extraParam = [(offerColor >> 16) & 255, (offerColor >> 8) & 255, offerColor & 255].join(",");
      }
    }
    this.events.dispatchEvent(
      new SetRoomPreviewerStuffDataEvent(RecolorableFurnitureCatalogWidget.createStuffData(colorString)),
    );
  }
  static createStuffData(colorString) {
    let channels = colorString.split(",");
    let habboMap = new HabboMap();
    habboMap.add("state", "0");
    habboMap.add("r", channels[0]);
    habboMap.add("g", channels[1]);
    habboMap.add("b", channels[2]);
    return new MapStuffData(habboMap);
  }
  dispose() {
    if (!this.disposed) {
      this.events.removeEventListener(CatalogWidgetEventEnum.WIDGETS_INITIALIZED, this.onWidgetsInitialized);
      this._paletteEvents.removeEventListener(CatalogWidgetEventEnum.COLOUR_INDEX, this.onPaletteColor);
      this._palette.dispose();
      this._palette = null;
      this._paletteEvents = null;
      this.events.removeEventListener(CatalogWidgetEventEnum.SELECT_PRODUCT, this.onOfferSelected);
      this._offer = null;
      this._colors = null;
      super.dispose();
    }
  }
  get paletteContainer() {
    return this._window.findChildByName("palette");
  }
  get paletteGrid() {
    return this.paletteContainer.findChildByName("colourGrid");
  }
};
