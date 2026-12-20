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
  setSelectedColorIndex(index) {
    if (this._colorGridWindow == null) return;
    let gridItem =
      index >= 0 && index < this._colorGridWindow.numGridItems ? this._colorGridWindow.getGridItemAt(index) : null;
    this.select(gridItem);
  }
  populate(windowManagerComponent) {
    if (!(this._view == null || this._colorGridWindow == null)) {
      this.populateColourGrid(windowManagerComponent);
    }
  }
  select(selectedGridItem) {
    let chosenIcon = this._selectedGridItem?.getChildByName("chosen");
    if (chosenIcon != null) {
      chosenIcon.visible = false;
    }
    this._selectedGridItem = selectedGridItem;
    chosenIcon = selectedGridItem?.getChildByName("chosen");
    if (chosenIcon != null) {
      chosenIcon.visible = true;
    }
  }
  populateColourGrid(windowManagerComponent) {
    this._colorGridWindow?.destroyGridItems();
    this._selectedGridItem = null;
    for (let color of this.colors) {
      let cell = windowManagerComponent.buildFromXML(this._colorCellXML);
      if (cell == null || this._colorGridWindow == null) continue;
      cell.addEventListener(WindowMouseEvent.CLICK, this.onClick);
      cell.background = true;
      cell.color = 4294967295;
      cell.width = this._colorCellFrame?.width ?? cell.width;
      cell.height = this._colorCellFrame?.height ?? cell.height;
      this._colorGridWindow.addGridItem(cell);
      let backgroundBorder = cell.findChildByTag("BG_BORDER");
      if (backgroundBorder != null && this._colorCellFrame != null) {
        backgroundBorder.bitmap = new BitmapData(this._colorCellFrame.width, this._colorCellFrame.height, true, 0);
        backgroundBorder.bitmap.copyPixels(this._colorCellFrame, this._colorCellFrame.rect, new FlashPoint(0, 0));
      }
      let colorImage = cell.findChildByTag("COLOR_IMAGE");
      if (colorImage != null && this._colorCellImage != null) {
        colorImage.bitmap = new BitmapData(this._colorCellImage.width, this._colorCellImage.height, true, 0);
        let red = ((color >> 16) & 255) / 255;
        let green = ((color >> 8) & 255) / 255;
        let blue = (color & 255) / 255;
        let colorTransform = new ColorTransform(red, green, blue);
        let tintedImage = this._colorCellImage.clone();
        tintedImage.colorTransform(tintedImage.rect, colorTransform);
        colorImage.bitmap.copyPixels(tintedImage, tintedImage.rect, new FlashPoint(0, 0));
      }
      let colorChosen = cell.findChildByTag("COLOR_CHOSEN");
      if (colorChosen != null && this._colorCellChosenImage != null) {
        colorChosen.bitmap = new BitmapData(
          this._colorCellChosenImage.width,
          this._colorCellChosenImage.height,
          true,
          16777215,
        );
        colorChosen.bitmap.copyPixels(
          this._colorCellChosenImage,
          this._colorCellChosenImage.rect,
          new FlashPoint(0, 0),
          null,
          null,
          true,
        );
        colorChosen.visible = false;
      }
    }
  }
  onClick = __name((event) => {
    let gridItemIndex = this._colorGridWindow?.getGridItemIndex(event.target) ?? -1;
    this.setSelectedColorIndex(gridItemIndex);
    if (this._view != null) {
      this._view.selectedColorIndex = gridItemIndex;
    }
  }, "onClick");
  storeAssets(assetLibraryCollection) {
    if (assetLibraryCollection == null) return;
    let dimmerColorChooserCell = assetLibraryCollection.getAssetByName("dimmer_color_chooser_cell");
    this._colorCellXML = dimmerColorChooserCell?.content;
    let asset = assetLibraryCollection.getAssetByName("dimmer_color_frame");
    this._colorCellFrame = asset?.content;
    asset = assetLibraryCollection.getAssetByName("dimmer_color_button");
    this._colorCellImage = asset?.content;
    asset = assetLibraryCollection.getAssetByName("dimmer_color_selected");
    this._colorCellChosenImage = asset?.content;
  }
  get colors() {
    return this._view?.colors ?? [];
  }
};
