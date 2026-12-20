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
  constructor(view, colorGridWindow, windowManagerComponent, assetLibraryCollection) {
    this._view = view;
    this._colorGridWindow = colorGridWindow;
    this.storeAssets(assetLibraryCollection);
    this.populate(windowManagerComponent);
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
  populate(windowManagerComponent) {
    if (!(this._view == null || this._colorGridWindow == null)) {
      this.populateColourGrid(windowManagerComponent);
    }
  }
  select(selectedGridItem) {
    let t = this._selectedGridItem?.getChildByName("chosen");
    if (t != null) {
      t.visible = false;
    }
    this._selectedGridItem = selectedGridItem;
    t = selectedGridItem?.getChildByName("chosen");
    if (t != null) {
      t.visible = true;
    }
  }
  populateColourGrid(windowManagerComponent) {
    this._colorGridWindow?.destroyGridItems();
    this._selectedGridItem = null;
    for (let t of this.colors) {
      let r = windowManagerComponent.buildFromXML(this._colorCellXML);
      if (r == null || this._colorGridWindow == null) continue;
      r.addEventListener(WindowMouseEvent.CLICK, this.onClick);
      r.background = true;
      r.color = 4294967295;
      r.width = this._colorCellFrame?.width ?? r.width;
      r.height = this._colorCellFrame?.height ?? r.height;
      this._colorGridWindow.addGridItem(r);
      let childByTag = r.findChildByTag("BG_BORDER");
      if (childByTag != null && this._colorCellFrame != null) {
        childByTag.bitmap = new BitmapData(this._colorCellFrame.width, this._colorCellFrame.height, true, 0);
        childByTag.bitmap.copyPixels(this._colorCellFrame, this._colorCellFrame.rect, new FlashPoint(0, 0));
      }
      let childByTag2 = r.findChildByTag("COLOR_IMAGE");
      if (childByTag2 != null && this._colorCellImage != null) {
        childByTag2.bitmap = new BitmapData(this._colorCellImage.width, this._colorCellImage.height, true, 0);
        let d = ((t >> 16) & 255) / 255;
        let c = ((t >> 8) & 255) / 255;
        let f = (t & 255) / 255;
        let colorTransform = new ColorTransform(d, c, f);
        let b = this._colorCellImage.clone();
        b.colorTransform(b.rect, colorTransform);
        childByTag2.bitmap.copyPixels(b, b.rect, new FlashPoint(0, 0));
      }
      let childByTag3 = r.findChildByTag("COLOR_CHOSEN");
      if (childByTag3 != null && this._colorCellChosenImage != null) {
        childByTag3.bitmap = new BitmapData(
          this._colorCellChosenImage.width,
          this._colorCellChosenImage.height,
          true,
          16777215,
        );
        childByTag3.bitmap.copyPixels(
          this._colorCellChosenImage,
          this._colorCellChosenImage.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        childByTag3.visible = false;
      }
    }
  }
  onClick = __name((e) => {
    let gridItemIndex = this._colorGridWindow?.getGridItemIndex(e.target) ?? -1;
    this.setSelectedColorIndex(gridItemIndex);
    if (this._view != null) {
      this._view.selectedColorIndex = gridItemIndex;
    }
  }, "onClick");
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let assetByName = assetLibraryCollection.getAssetByName("dimmer_color_chooser_cell");
    this._colorCellXML = assetByName?.content;
    let r = assetLibraryCollection.getAssetByName("dimmer_color_frame");
    this._colorCellFrame = r?.content;
    r = assetLibraryCollection.getAssetByName("dimmer_color_button");
    this._colorCellImage = r?.content;
    r = assetLibraryCollection.getAssetByName("dimmer_color_selected");
    this._colorCellChosenImage = r?.content;
  }
  get colors() {
    return this._view?.colors ?? [];
  }
};
