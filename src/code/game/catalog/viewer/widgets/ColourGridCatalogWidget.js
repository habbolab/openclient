var ColourGridCatalogWidget = class extends CatalogWidget {
  static {
    __name(this, "ColourGridCatalogWidget");
  }
  _colours = [];
  _colourGrid = null;
  _colourChooserLayout = null;
  _backgroundBitmap = this.getAssetBitmapData("");
  _colourBitmap = this.getAssetBitmapData("");
  _chosenColourBitmap = this.getAssetBitmapData("");
  _selectedGridItem = null;
  _assetNamesCacheKey = "";
  _colourContainerCache = new Map();
  constructor(window) {
    super(window);
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.COLOUR_GRID);
    if (!(this._window?.tags.indexOf("FIXED") !== -1) && this._window?.getChildAt(0) != null) {
      let firstChild = this._window.getChildAt(0);
      firstChild.width = this._window.width;
      firstChild.height = this._window.height;
    }
    this._colourGrid = this._window?.findChildByName("colourGrid");
    if (this._colourGrid != null && this.window != null) {
      this._colourGrid.width = this.window.width - 6;
      this._colourGrid.height = this.window.height - 6;
    }
    let colorChooserCell = this.page?.viewer.catalog?.assets.getAssetByName("color_chooser_cell") ?? null;
    this._colourChooserLayout =
      colorChooserCell instanceof XmlAsset && colorChooserCell.content instanceof xmlFactory
        ? colorChooserCell.content
        : null;
    this.events?.addEventListener?.(CatalogWidgetEventEnum.COLOUR_ARRAY, this.onAvailableColours);
    this.events?.addEventListener?.(CatalogWidgetEventEnum.MULTI_COLOUR_ARRAY, this.onAvailableMultiColours);
    return true;
  }
  dispose() {
    if (this._colourGrid != null && !this._colourGrid.disposed) {
      this._colourGrid.destroyGridItems();
      this._colourGrid.dispose();
    }
    this._colourGrid = null;
    this._colourChooserLayout = null;
    this._selectedGridItem = null;
    this._backgroundBitmap = null;
    this._colourBitmap = null;
    this._chosenColourBitmap = null;
    this._colourContainerCache.clear();
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.COLOUR_ARRAY, this.onAvailableColours);
    this.events?.removeEventListener?.(CatalogWidgetEventEnum.MULTI_COLOUR_ARRAY, this.onAvailableMultiColours);
    super.dispose();
  }
  onAvailableColours = __name((event) => {
    if (!(this.disposed || this._window == null || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colours = [];
      event.colours.forEach((colour) => this._colours.push([colour]));
      this._backgroundBitmap = this.getAssetBitmapData(event.backgroundAssetName);
      this._colourBitmap = this.getAssetBitmapData(event.colourAssetName);
      this._chosenColourBitmap = this.getAssetBitmapData(event.chosenColourAssetName);
      this._assetNamesCacheKey = `${event.backgroundAssetName}	${event.colourAssetName}`;
      this.populateColourGrid();
      this.select(this._colourGrid?.getGridItemAt(event.index));
    }
  }, "onAvailableColours");
  onAvailableMultiColours = __name((event) => {
    if (!(this.disposed || this._window == null || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colours = [];
      event.colours.forEach((colours) => this._colours.push(colours.slice()));
      this._backgroundBitmap = this.getAssetBitmapData(event.backgroundAssetName);
      this._colourBitmap = this.getAssetBitmapData(event.colourAssetName);
      this._chosenColourBitmap = this.getAssetBitmapData(event.chosenColourAssetName);
      this.populateColourGrid();
      this.select(this._colourGrid?.getGridItemAt(0));
    }
  }, "onAvailableMultiColours");
  select(selectedGridItem) {
    let chosen = this._selectedGridItem?.getChildByName("chosen");
    if (chosen != null) {
      chosen.visible = false;
    }
    this._selectedGridItem = selectedGridItem;
    let newChosen = this._selectedGridItem?.getChildByName("chosen");
    if (newChosen != null) {
      newChosen.visible = true;
    }
  }
  populateColourGrid() {
    if (!(this.disposed || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colourGrid.removeGridItems();
      this._selectedGridItem = null;
      for (let i = 0; i < this._colours.length; i++) {
        let colours = this._colours[i];
        if (colours.length === 0) continue;
        let colorContainer = this.createColorContainer(colours, i);
        this._colourGrid.addGridItem(colorContainer);
        let colorChosen = colorContainer.findChildByTag("COLOR_CHOSEN");
        if (colorChosen != null && this._chosenColourBitmap != null) {
          colorChosen.bitmap = this._chosenColourBitmap.clone();
          colorChosen.visible = false;
        }
      }
    }
  }
  createColorContainer(colours, index) {
    let cacheKey = this.coloursCacheKey(colours, index);
    let cachedContainer = this._colourContainerCache.get(cacheKey);
    if (cachedContainer != null) return cachedContainer;
    let colorContainer = this.page?.viewer.catalog?.windowManager.buildFromXML(this._colourChooserLayout);
    if (colorContainer == null) throw new Error("Colour chooser cell layout is missing.");
    colorContainer.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    colorContainer.background = true;
    colorContainer.color = 4294967295;
    if (this._backgroundBitmap != null) {
      colorContainer.width = this._backgroundBitmap.width;
      colorContainer.height = this._backgroundBitmap.height;
    }
    let backgroundBorder = colorContainer.findChildByTag("BG_BORDER");
    if (backgroundBorder != null && this._backgroundBitmap != null) {
      backgroundBorder.bitmap = this._backgroundBitmap.clone();
    }
    let colorImage = colorContainer.findChildByTag("COLOR_IMAGE");
    if (colorImage != null && this._colourBitmap != null) {
      colorImage.bitmap = new BitmapData(this._colourBitmap.width, this._colourBitmap.height, true, 0);
      let tintedBitmap = this._colourBitmap.clone();
      this.tintBitmap(tintedBitmap, colours[0]);
      colorImage.bitmap.copyPixels(tintedBitmap, tintedBitmap.rect, new FlashPoint(0, 0));
      tintedBitmap.dispose();
      if (colours.length > 1) {
        let secondTintedBitmap = this._colourBitmap.clone();
        this.tintBitmap(secondTintedBitmap, colours[1]);
        let halfWidth = Math.floor(secondTintedBitmap.width / 2);
        colorImage.bitmap.copyPixels(
          secondTintedBitmap,
          new FlashRectangle(halfWidth, 0, secondTintedBitmap.width - halfWidth, secondTintedBitmap.height),
          new FlashPoint(secondTintedBitmap.width / 2, 0),
        );
        secondTintedBitmap.dispose();
      }
    }
    this._colourContainerCache.set(cacheKey, colorContainer);
    return colorContainer;
  }
  coloursCacheKey(colours, index) {
    return `${this._assetNamesCacheKey}	${index}	${colours.join("	")}`;
  }
  tintBitmap(bitmap, colour) {
    let red = 255;
    let green = 255;
    let blue = 255;
    if (colour >= 0) {
      red = (colour >> 16) & 255;
      green = (colour >> 8) & 255;
      blue = colour & 255;
    }
    bitmap.colorTransform(bitmap.rect, new ColorTransform(red / 255, green / 255, blue / 255));
  }
  onClick = __name((event) => {
    let target = event.target;
    if (target == null || this._colourGrid == null) return;
    this.select(target);
    let gridItemIndex = this._colourGrid.getGridItemIndex(target);
    this.events?.dispatchEvent?.(new CatalogWidgetColourIndexEvent(gridItemIndex));
  }, "onClick");
};
