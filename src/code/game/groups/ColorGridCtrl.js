var ColorGridCtrl = class {
  static {
    __name(this, "ColorGridCtrl");
  }
  _manager;
  _hostContainer = null;
  _parentCallback;
  _colorData = null;
  _colorItemGrid = null;
  _selectedColorIndex = -1;
  _colorChooserSelectedBitmap = null;
  _backgroundImageBitmap = null;
  _colorChooserForegroundBitmap = null;
  _disposed = false;
  constructor(manager, parentCallback) {
    this._manager = manager;
    this._parentCallback = parentCallback;
  }
  get selectedColorIndex() {
    return this._selectedColorIndex;
  }
  get isInitialized() {
    return this._colorData != null && this._colorItemGrid != null;
  }
  dispose() {
    if (!this._disposed) {
      this._colorItemGrid?.destroyGridItems();
      this._colorItemGrid = null;
      this._backgroundImageBitmap?.dispose();
      this._backgroundImageBitmap = null;
      this._colorChooserForegroundBitmap?.dispose();
      this._colorChooserForegroundBitmap = null;
      this._colorChooserSelectedBitmap?.dispose();
      this._colorChooserSelectedBitmap = null;
      this._manager = null;
      this._hostContainer = null;
      this._parentCallback = null;
      this._colorData = null;
      this._disposed = true;
    }
  }
  createAndAttach(hostContainer, gridName, colorData) {
    if (
      !(this._colorItemGrid != null || hostContainer == null || gridName == null || colorData == null) &&
      ((this._hostContainer = hostContainer),
      (this._colorData = colorData),
      (this._colorItemGrid = this._hostContainer.findChildByName(gridName)),
      (this._backgroundImageBitmap = this.getBitmap("color_chooser_bg")),
      (this._colorChooserForegroundBitmap = this.getBitmap("color_chooser_fg")),
      (this._colorChooserSelectedBitmap = this.getBitmap("color_chooser_selected")),
      !(
        this._colorItemGrid == null ||
        this._backgroundImageBitmap == null ||
        this._colorChooserForegroundBitmap == null ||
        this._colorChooserSelectedBitmap == null
      ))
    )
      for (let guildColorData of this._colorData) {
        let xmlWindow = this._manager?.getXmlWindow("badge_color_item");
        if (xmlWindow != null) {
          xmlWindow.procedure = (windowEvent, windowModel) => {
            this.onClick(windowEvent, windowModel);
          };
          xmlWindow.background = true;
          xmlWindow.color = 4290689957;
          xmlWindow.width = this._backgroundImageBitmap.width;
          xmlWindow.height = this._backgroundImageBitmap.height;
          this.setGridItemBitmap(xmlWindow, "background", this._backgroundImageBitmap, true, null);
          this.setGridItemBitmap(xmlWindow, "foreground", this._colorChooserForegroundBitmap, true, guildColorData);
          this.setGridItemBitmap(xmlWindow, "selected", this._colorChooserSelectedBitmap, false, null);
          this._colorItemGrid.addGridItem(xmlWindow);
        }
      }
  }
  setSelectedColorIndex(selectedColorIndex, notifyParent = true) {
    if (selectedColorIndex < 0) {
      selectedColorIndex = 0;
    }
    if (
      this._colorItemGrid != null &&
      this._selectedColorIndex !== selectedColorIndex &&
      selectedColorIndex < this._colorItemGrid.numGridItems
    ) {
      this.setSelectedItemVisibility(this._selectedColorIndex, false);
      this._selectedColorIndex = selectedColorIndex;
      this.setSelectedItemVisibility(this._selectedColorIndex, true);
    }
    if (notifyParent && this._parentCallback != null) {
      this._parentCallback(this);
    }
  }
  setSelectedColorById(colorId) {
    if (!(!this.isInitialized || this._colorData == null)) {
      for (let i = 0; i < this._colorData.length; i++)
        if (this._colorData[i].id === colorId) {
          this.setSelectedColorIndex(i);
          return;
        }
      this.setSelectedColorIndex(0);
    }
  }
  getSelectedColorId() {
    return this.getSelectedColorData()?.id ?? 0;
  }
  getSelectedColorData() {
    return this._colorData != null && this._selectedColorIndex >= 0 && this._selectedColorIndex < this._colorData.length
      ? this._colorData[this._selectedColorIndex]
      : null;
  }
  setGridItemBitmap(gridItem, childName, bitmapData, visible, guildColorData) {
    let childByName = gridItem.findChildByName(childName);
    if (childByName == null) return;
    let bitmapClone = bitmapData.clone();
    if (guildColorData != null) {
      bitmapClone.colorTransform(
        bitmapClone.rect,
        new ColorTransform(guildColorData.red / 255, guildColorData.green / 255, guildColorData.blue / 255),
      );
    }
    childByName.bitmap = bitmapClone;
    childByName.visible = visible;
  }
  getBitmap(assetName) {
    let content = this._manager?.assets.getAssetByName(assetName)?.content;
    if (content != null) return content;
    throw new Error(`Failed to load bitmap asset ${assetName} in ColorGridCtrl`);
  }
  setSelectedItemVisibility(itemIndex, visible) {
    if (this._colorItemGrid == null || itemIndex < 0 || itemIndex >= this._colorItemGrid.numGridItems) return;
    let childByName = this._colorItemGrid.getGridItemAt(itemIndex)?.findChildByName("selected");
    if (childByName != null) {
      childByName.visible = visible;
    }
  }
  onClick(windowEvent, windowModel) {
    if (!(windowEvent.type !== WindowMouseEvent.CLICK || this._colorItemGrid == null)) {
      this.setSelectedColorIndex(this._colorItemGrid.getGridItemIndex(windowModel));
    }
  }
};
