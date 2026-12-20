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
  constructor(manager, parentCtrl, layerIndex) {
    this._manager = manager;
    this._parentCtrl = parentCtrl;
    this._layerIndex = layerIndex;
    this._layerOptions = new BadgeLayerOptions();
    this._layerOptions.layerIndex_ = layerIndex;
    this._addPartImage = this._manager.getButtonImage("badge_part_add");
  }
  get layerOptions() {
    return this._layerOptions;
  }
  createWindow() {
    if (this._layerWindow != null || this._parentCtrl == null || this._manager == null) return;
    let parentContainer = this._parentCtrl.partEditContainer?.findChildByName(BadgeLayerCtrl.PARENT_CONTAINER_NAME);
    this._layerWindow = this._manager.getXmlWindow("badge_layer");
    if (parentContainer == null || this._layerWindow == null) return;
    let previewContainer = this._layerWindow.findChildByName("preview_container");
    this._partPreview = previewContainer?.findChildByName("part_preview");
    if (this._partPreview != null) {
      this._partPreview.bitmap = this._manager.getButtonImage("badge_part_add");
    }
    this._partButton = previewContainer?.findChildByName("part_button");
    if (this._partButton != null) {
      this._partButton.procedure = (windowEvent, windowModel) => {
        this.onPartPreviewButtonClick(windowEvent, windowModel);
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
        this._positionGrid.procedure = (windowEvent, windowModel) => {
          this.onPositionGridClick(windowEvent, windowModel);
        };
      }
    }
    let badgeColors = this._manager.guildEditorData?.badgeColors ?? null;
    this._colorGridCtrl = new ColorGridCtrl(this._manager, (colorGridCtrl) => {
      this.onColorSelected(colorGridCtrl);
    });
    this._colorGridCtrl.createAndAttach(this._layerWindow, "color_selector", badgeColors);
    if (this._layerOptions.layerIndex_ === BadgeLayerCtrl.BASE_LAYER_INDEX) {
      parentContainer.addListItem(this._layerWindow);
    } else {
      parentContainer.addListItemAt(this._layerWindow, 0);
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
  setLayerOptions(badgeLayerOptions) {
    if (badgeLayerOptions.layerIndex_ !== this._layerOptions.layerIndex_)
      throw new Error("Tried to set layer option with invalid layerIndex value");
    let changed = false;
    let layerOptions = this._layerOptions;
    this._layerOptions = badgeLayerOptions.clone();
    if (!this._layerOptions.isGridEqual(layerOptions)) {
      this.updatePositionPicker(false);
      changed = true;
    }
    if (layerOptions.colorIndex !== this._layerOptions.colorIndex) {
      this._colorGridCtrl?.setSelectedColorIndex(this._layerOptions.colorIndex, false);
      this._layerOptions.colorIndex = this._colorGridCtrl?.selectedColorIndex ?? this._layerOptions.colorIndex;
      changed = true;
    }
    if (changed || layerOptions.partIndex !== this._layerOptions.partIndex) {
      this.updateSelectedPart();
    }
  }
  updateSelectedPart() {
    let partItemImage = this._parentCtrl?.badgeSelectPartCtrl?.getPartItemImage(this.layerOptions) ?? null;
    if (partItemImage == null) {
      partItemImage = this._addPartImage;
    }
    !(partItemImage == null || this._partPreview == null) &&
      (this._partPreview.bitmap?.dispose(),
      (this._partPreview.bitmap = new BitmapData(partItemImage.width, partItemImage.height)),
      this._partPreview.bitmap.copyPixels(partItemImage, partItemImage.rect, new FlashPoint()),
      this._parentCtrl?.onPartChanged(this));
  }
  onColorSelected(colorGridCtrl) {
    if (this._layerOptions.colorIndex !== colorGridCtrl.selectedColorIndex) {
      this._layerOptions.colorIndex = colorGridCtrl.selectedColorIndex;
      this.updateSelectedPart();
    }
  }
  updatePositionPicker(updatePart = true) {
    if (this._positionPicker != null) {
      this._positionPicker.x = this._layerOptions.gridX * 14 + 1;
      this._positionPicker.y = this._layerOptions.gridY * 14 + 1;
    }
    if (updatePart) {
      this.updateSelectedPart();
    }
  }
  onPositionGridClick(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK || this._positionPicker == null) return;
    let mouseEvent = windowEvent;
    this._layerOptions.gridX = Math.min(2, Math.max(0, Math.floor(mouseEvent.localX / 14)));
    this._layerOptions.gridY = Math.min(2, Math.max(0, Math.floor(mouseEvent.localY / 14)));
    this.updatePositionPicker();
  }
  onPartPreviewButtonClick(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this._parentCtrl?.onShowSelectPart(this);
    }
  }
};
