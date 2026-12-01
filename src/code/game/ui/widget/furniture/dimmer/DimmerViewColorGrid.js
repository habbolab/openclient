var DimmerViewColorGrid = class {
  static {
    __name(this, "DimmerViewColorGrid");
  }
  _colorGridWindow;
  _view;
  _colorCellXML = null;
  _colorCellFrame = null;
  _colorCellImage = null;
  _colorCellChosenImage = null;
  _selectedGridItem = null;
  constructor(e, t, r, a) {
    this._view = e;
    this._colorGridWindow = t;
    this.storeAssets(a);
    this.populate(r);
  }
  dispose() {
    this._view = null;
    this._colorGridWindow = null;
    this._colorCellXML = null;
    this._colorCellFrame = null;
    this._colorCellImage = null;
    this._colorCellChosenImage = null;
  }
  setSelectedColorIndex(e) {
    if (this._colorGridWindow == null) return;
    let t = e >= 0 && e < this._colorGridWindow.numGridItems ? this._colorGridWindow.getGridItemAt(e) : null;
    this.select(t);
  }
  populate(e) {
    if (!(this._view == null || this._colorGridWindow == null)) {
      this.populateColourGrid(e);
    }
  }
  select(e) {
    let t = this._selectedGridItem?.getChildByName("chosen");
    if (t != null) {
      t.visible = false;
    }
    this._selectedGridItem = e;
    t = e?.getChildByName("chosen");
    if (t != null) {
      t.visible = true;
    }
  }
  populateColourGrid(e) {
    this._colorGridWindow?.destroyGridItems();
    this._selectedGridItem = null;
    for (let t of this.colors) {
      let r = e.buildFromXML(this._colorCellXML);
      if (r == null || this._colorGridWindow == null) continue;
      r.addEventListener(WindowMouseEvent.CLICK, this.onClick);
      r.background = true;
      r.color = 4294967295;
      r.width = this._colorCellFrame?.width ?? r.width;
      r.height = this._colorCellFrame?.height ?? r.height;
      this._colorGridWindow.addGridItem(r);
      let a = r.findChildByTag("BG_BORDER");
      if (a != null && this._colorCellFrame != null) {
        a.bitmap = new BitmapData(this._colorCellFrame.width, this._colorCellFrame.height, true, 0);
        a.bitmap.copyPixels(this._colorCellFrame, this._colorCellFrame.rect, new FlashPoint(0, 0));
      }
      let s = r.findChildByTag("COLOR_IMAGE");
      if (s != null && this._colorCellImage != null) {
        s.bitmap = new BitmapData(this._colorCellImage.width, this._colorCellImage.height, true, 0);
        let d = ((t >> 16) & 255) / 255;
        let c = ((t >> 8) & 255) / 255;
        let f = (t & 255) / 255;
        let l = new ColorTransform(d, c, f);
        let b = this._colorCellImage.clone();
        b.colorTransform(b.rect, l);
        s.bitmap.copyPixels(b, b.rect, new FlashPoint(0, 0));
      }
      let o = r.findChildByTag("COLOR_CHOSEN");
      if (o != null && this._colorCellChosenImage != null) {
        o.bitmap = new BitmapData(this._colorCellChosenImage.width, this._colorCellChosenImage.height, true, 16777215);
        o.bitmap.copyPixels(
          this._colorCellChosenImage,
          this._colorCellChosenImage.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        o.visible = false;
      }
    }
  }
  onClick = __name((e) => {
    let t = this._colorGridWindow?.getGridItemIndex(e.target) ?? -1;
    this.setSelectedColorIndex(t);
    if (this._view != null) {
      this._view.selectedColorIndex = t;
    }
  }, "onClick");
  storeAssets(e) {
    if (e == null) return;
    let t = e.getAssetByName("dimmer_color_chooser_cell");
    this._colorCellXML = t?.content;
    let r = e.getAssetByName("dimmer_color_frame");
    this._colorCellFrame = r?.content;
    r = e.getAssetByName("dimmer_color_button");
    this._colorCellImage = r?.content;
    r = e.getAssetByName("dimmer_color_selected");
    this._colorCellChosenImage = r?.content;
  }
  get colors() {
    return this._view?.colors ?? [];
  }
};
