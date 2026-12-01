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
  constructor(e, t) {
    this._manager = e;
    this._parentCallback = t;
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
  createAndAttach(e, t, r) {
    if (
      !(this._colorItemGrid != null || e == null || t == null || r == null) &&
      ((this._hostContainer = e),
      (this._colorData = r),
      (this._colorItemGrid = this._hostContainer.findChildByName(t)),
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
      for (let a of this._colorData) {
        let s = this._manager?.getXmlWindow("badge_color_item");
        if (s != null) {
          s.procedure = (o, d) => {
            this.onClick(o, d);
          };
          s.background = true;
          s.color = 4290689957;
          s.width = this._backgroundImageBitmap.width;
          s.height = this._backgroundImageBitmap.height;
          this.setGridItemBitmap(s, "background", this._backgroundImageBitmap, true, null);
          this.setGridItemBitmap(s, "foreground", this._colorChooserForegroundBitmap, true, a);
          this.setGridItemBitmap(s, "selected", this._colorChooserSelectedBitmap, false, null);
          this._colorItemGrid.addGridItem(s);
        }
      }
  }
  setSelectedColorIndex(e, t = true) {
    if (e < 0) {
      e = 0;
    }
    if (this._colorItemGrid != null && this._selectedColorIndex !== e && e < this._colorItemGrid.numGridItems) {
      this.setSelectedItemVisibility(this._selectedColorIndex, false);
      this._selectedColorIndex = e;
      this.setSelectedItemVisibility(this._selectedColorIndex, true);
    }
    if (t && this._parentCallback != null) {
      this._parentCallback(this);
    }
  }
  setSelectedColorById(e) {
    if (!(!this.isInitialized || this._colorData == null)) {
      for (let t = 0; t < this._colorData.length; t++)
        if (this._colorData[t].id === e) {
          this.setSelectedColorIndex(t);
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
  setGridItemBitmap(e, t, r, a, s) {
    let o = e.findChildByName(t);
    if (o == null) return;
    let d = r.clone();
    if (s != null) {
      d.colorTransform(d.rect, new ColorTransform(s.red / 255, s.green / 255, s.blue / 255));
    }
    o.bitmap = d;
    o.visible = a;
  }
  getBitmap(e) {
    let r = this._manager?.assets.getAssetByName(e)?.content;
    if (r != null) return r;
    throw new Error(`Failed to load bitmap asset ${e} in ColorGridCtrl`);
  }
  setSelectedItemVisibility(e, t) {
    if (this._colorItemGrid == null || e < 0 || e >= this._colorItemGrid.numGridItems) return;
    let a = this._colorItemGrid.getGridItemAt(e)?.findChildByName("selected");
    if (a != null) {
      a.visible = t;
    }
  }
  onClick(e, t) {
    if (!(e.type !== WindowMouseEvent.CLICK || this._colorItemGrid == null)) {
      this.setSelectedColorIndex(this._colorItemGrid.getGridItemIndex(t));
    }
  }
};
