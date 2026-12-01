var BadgeLayerCtrl = class BadgeLayerCtrl {
  static {
    __name(this, "BadgeLayerCtrl");
  }
  static BASE_LAYER_INDEX = 0;
  static PARENT_CONTAINER_NAME = "part_edit_list";
  _manager;
  _parentCtrl;
  _layerIndex = 0;
  _layerOptions;
  _layerWindow = null;
  _colorGridCtrl = null;
  _disposed = false;
  _addPartImage;
  _partPreview = null;
  _partButton = null;
  _positionContainer = null;
  _positionPicker = null;
  _positionGrid = null;
  constructor(e, t, r) {
    this._manager = e;
    this._parentCtrl = t;
    this._layerIndex = r;
    this._layerOptions = new BadgeLayerOptions();
    this._layerOptions.layerIndex_ = r;
    this._addPartImage = this._manager.getButtonImage("badge_part_add");
  }
  get layerOptions() {
    return this._layerOptions;
  }
  createWindow() {
    if (this._layerWindow != null || this._parentCtrl == null || this._manager == null) return;
    let e = this._parentCtrl.partEditContainer?.findChildByName(BadgeLayerCtrl.PARENT_CONTAINER_NAME);
    this._layerWindow = this._manager.getXmlWindow("badge_layer");
    if (e == null || this._layerWindow == null) return;
    let t = this._layerWindow.findChildByName("preview_container");
    this._partPreview = t?.findChildByName("part_preview");
    if (this._partPreview != null) {
      this._partPreview.bitmap = this._manager.getButtonImage("badge_part_add");
    }
    this._partButton = t?.findChildByName("part_button");
    if (this._partButton != null) {
      this._partButton.procedure = (a, s) => {
        this.onPartPreviewButtonClick(a, s);
      };
    }
    this._positionContainer = this._layerWindow.findChildByName("position_container");
    this._positionPicker = this._positionContainer?.findChildByName("position_picker");
    this._positionGrid = this._positionContainer?.findChildByName("position_grid");
    if (this._positionPicker != null) {
      this._positionPicker.bitmap = this._manager.getButtonImage("position_picker");
    }
    if (this._positionGrid != null) {
      this._positionGrid.bitmap = this._manager.getButtonImage("position_grid");
    }
    if (this._layerIndex === 0) {
      if (this._positionGrid != null) {
        this._positionGrid.visible = false;
      }
      if (this._positionPicker != null) {
        this._positionPicker.visible = false;
      }
    } else {
      if (this._positionGrid != null) {
        this._positionGrid.procedure = (a, s) => {
          this.onPositionGridClick(a, s);
        };
      }
    }
    let r = this._manager.guildEditorData?.badgeColors ?? null;
    this._colorGridCtrl = new ColorGridCtrl(this._manager, (a) => {
      this.onColorSelected(a);
    });
    this._colorGridCtrl.createAndAttach(this._layerWindow, "color_selector", r);
    if (this._layerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      e.addListItem(this._layerWindow);
    } else {
      e.addListItemAt(this._layerWindow, 0);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._colorGridCtrl?.dispose();
      this._colorGridCtrl = null;
      this._layerWindow?.dispose();
      this._layerWindow = null;
      this._partPreview = null;
      this._partButton = null;
      this._positionContainer = null;
      this._positionPicker = null;
      this._positionGrid = null;
      this._addPartImage = null;
      this._manager = null;
      this._parentCtrl = null;
      this._disposed = true;
    }
  }
  setLayerOptions(e) {
    if (e.layerIndex_ !== this._layerOptions.layerIndex_)
      throw new Error("Tried to set layer option with invalid layerIndex value");
    let t = false;
    let r = this._layerOptions;
    this._layerOptions = e.clone();
    if (!this._layerOptions.isGridEqual(r)) {
      this.updatePositionPicker(false);
      t = true;
    }
    if (r.colorIndex !== this._layerOptions.colorIndex) {
      this._colorGridCtrl?.setSelectedColorIndex(this._layerOptions.colorIndex, false);
      this._layerOptions.colorIndex = this._colorGridCtrl?.selectedColorIndex ?? this._layerOptions.colorIndex;
      t = true;
    }
    if (t || r.partIndex !== this._layerOptions.partIndex) {
      this.updateSelectedPart();
    }
  }
  updateSelectedPart() {
    let e = this._parentCtrl?.badgeSelectPartCtrl?.getPartItemImage(this.layerOptions) ?? null;
    if (e == null) {
      e = this._addPartImage;
    }
    !(e == null || this._partPreview == null) &&
      (this._partPreview.bitmap?.dispose(),
      (this._partPreview.bitmap = new BitmapData(e.width, e.height)),
      this._partPreview.bitmap.copyPixels(e, e.rect, new FlashPoint()),
      this._parentCtrl?.onPartChanged(this));
  }
  onColorSelected(e) {
    if (this._layerOptions.colorIndex !== e.selectedColorIndex) {
      this._layerOptions.colorIndex = e.selectedColorIndex;
      this.updateSelectedPart();
    }
  }
  updatePositionPicker(e = true) {
    if (this._positionPicker != null) {
      this._positionPicker.x = this._layerOptions.gridX * 14 + 1;
      this._positionPicker.y = this._layerOptions.gridY * 14 + 1;
    }
    if (e) {
      this.updateSelectedPart();
    }
  }
  onPositionGridClick(e, t) {
    if (e.type !== WindowMouseEvent.CLICK || this._positionPicker == null) return;
    let r = e;
    this._layerOptions.gridX = Math.min(2, Math.max(0, Math.floor(r.localX / 14)));
    this._layerOptions.gridY = Math.min(2, Math.max(0, Math.floor(r.localY / 14)));
    this.updatePositionPicker();
  }
  onPartPreviewButtonClick(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this._parentCtrl?.onShowSelectPart(this);
    }
  }
};
