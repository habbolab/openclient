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
  constructor(e) {
    super(e);
  }
  init() {
    if (!super.init()) return false;
    this.attachWidgetView(CatalogWidgetEnum.COLOUR_GRID);
    if (!(this._window?.tags.indexOf("FIXED") !== -1) && this._window?.getChildAt(0) != null) {
      let a = this._window.getChildAt(0);
      a.width = this._window.width;
      a.height = this._window.height;
    }
    this._colourGrid = this._window?.findChildByName("colourGrid");
    if (this._colourGrid != null && this.window != null) {
      this._colourGrid.width = this.window.width - 6;
      this._colourGrid.height = this.window.height - 6;
    }
    let r = this.page?.viewer.catalog?.assets.getAssetByName("color_chooser_cell") ?? null;
    this._colourChooserLayout = r instanceof XmlAsset && r.content instanceof xmlFactory ? r.content : null;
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
  onAvailableColours = __name((e) => {
    if (!(this.disposed || this._window == null || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colours = [];
      e.colours.forEach((t) => this._colours.push([t]));
      this._backgroundBitmap = this.getAssetBitmapData(e.backgroundAssetName);
      this._colourBitmap = this.getAssetBitmapData(e.colourAssetName);
      this._chosenColourBitmap = this.getAssetBitmapData(e.chosenColourAssetName);
      this._assetNamesCacheKey = `${e.backgroundAssetName}	${e.colourAssetName}`;
      this.populateColourGrid();
      this.select(this._colourGrid?.getGridItemAt(e.index));
    }
  }, "onAvailableColours");
  onAvailableMultiColours = __name((e) => {
    if (!(this.disposed || this._window == null || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colours = [];
      e.colours.forEach((t) => this._colours.push(t.slice()));
      this._backgroundBitmap = this.getAssetBitmapData(e.backgroundAssetName);
      this._colourBitmap = this.getAssetBitmapData(e.colourAssetName);
      this._chosenColourBitmap = this.getAssetBitmapData(e.chosenColourAssetName);
      this.populateColourGrid();
      this.select(this._colourGrid?.getGridItemAt(0));
    }
  }, "onAvailableMultiColours");
  select(e) {
    let t = this._selectedGridItem?.getChildByName("chosen");
    if (t != null) {
      t.visible = false;
    }
    this._selectedGridItem = e;
    let r = this._selectedGridItem?.getChildByName("chosen");
    if (r != null) {
      r.visible = true;
    }
  }
  populateColourGrid() {
    if (!(this.disposed || this._colourGrid == null || this._colourGrid.disposed)) {
      this._colourGrid.removeGridItems();
      this._selectedGridItem = null;
      for (let e = 0; e < this._colours.length; e++) {
        let t = this._colours[e];
        if (t.length === 0) continue;
        let r = this.createColorContainer(t, e);
        this._colourGrid.addGridItem(r);
        let a = r.findChildByTag("COLOR_CHOSEN");
        if (a != null && this._chosenColourBitmap != null) {
          a.bitmap = this._chosenColourBitmap.clone();
          a.visible = false;
        }
      }
    }
  }
  createColorContainer(e, t) {
    let r = this.coloursCacheKey(e, t);
    let a = this._colourContainerCache.get(r);
    if (a != null) return a;
    let o = this.page?.viewer.catalog?.windowManager.buildFromXML(this._colourChooserLayout);
    if (o == null) throw new Error("Colour chooser cell layout is missing.");
    o.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    o.background = true;
    o.color = 4294967295;
    if (this._backgroundBitmap != null) {
      o.width = this._backgroundBitmap.width;
      o.height = this._backgroundBitmap.height;
    }
    let d = o.findChildByTag("BG_BORDER");
    if (d != null && this._backgroundBitmap != null) {
      d.bitmap = this._backgroundBitmap.clone();
    }
    let c = o.findChildByTag("COLOR_IMAGE");
    if (c != null && this._colourBitmap != null) {
      c.bitmap = new BitmapData(this._colourBitmap.width, this._colourBitmap.height, true, 0);
      let f = this._colourBitmap.clone();
      this.tintBitmap(f, e[0]);
      c.bitmap.copyPixels(f, f.rect, new FlashPoint(0, 0));
      f.dispose();
      if (e.length > 1) {
        let l = this._colourBitmap.clone();
        this.tintBitmap(l, e[1]);
        let b = Math.floor(l.width / 2);
        c.bitmap.copyPixels(l, new FlashRectangle(b, 0, l.width - b, l.height), new FlashPoint(l.width / 2, 0));
        l.dispose();
      }
    }
    this._colourContainerCache.set(r, o);
    return o;
  }
  coloursCacheKey(e, t) {
    return `${this._assetNamesCacheKey}	${t}	${e.join("	")}`;
  }
  tintBitmap(e, t) {
    let r = 255;
    let a = 255;
    let s = 255;
    if (t >= 0) {
      r = (t >> 16) & 255;
      a = (t >> 8) & 255;
      s = t & 255;
    }
    e.colorTransform(e.rect, new ColorTransform(r / 255, a / 255, s / 255));
  }
  onClick = __name((e) => {
    let t = e.target;
    if (t == null || this._colourGrid == null) return;
    this.select(t);
    let r = this._colourGrid.getGridItemIndex(t);
    this.events?.dispatchEvent?.(new CatalogWidgetColourIndexEvent(r));
  }, "onClick");
};
