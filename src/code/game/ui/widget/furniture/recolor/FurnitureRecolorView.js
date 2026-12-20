var FurnitureRecolorView = class {
  constructor(controller) {
    this._controller = controller;
    this._window = controller.windowManager.buildFromXML(
      xmlFactory(String(controller.assets.getAssetByName("furniture_recolor_xml").content)),
      1,
    );
    this._preview = new FurnitureRecolorPreviewView(this.previewContainer, controller.roomEngine);
    this._originalPreview = new FurnitureRecolorPreviewView(this.originalPreviewContainer, controller.roomEngine);
    this._colorItemTemplate = this.defaultColors.removeGridItemAt(0);
    this._defaultPalette = new FurnitureRecolorPaletteView(
      this.defaultColors,
      this._colorItemTemplate,
      this.onPaletteColor,
    );
    this._roomPalette = new FurnitureRecolorPaletteView(this.roomColors, this._colorItemTemplate, this.onPaletteColor);
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    this.applyButton.addEventListener(WindowMouseEvent.CLICK, this.onApply);
    this._window.center();
  }
  static {
    __name(this, "FurnitureRecolorView");
  }
  _window;
  _color = 0;
  _preview;
  _originalPreview;
  _colorItemTemplate;
  _defaultPalette;
  _roomPalette;
  _disposed = false;
  open(roomObject, color, roomColorList) {
    this._defaultPalette.setColors(this._controller.allowedColors);
    this.updateRoomColors(roomColorList);
    this.roomColors.scrollV = 0;
    this._originalPreview.open(roomObject, color);
    this._preview.open(roomObject, color);
    this.onPaletteColor(color);
    this.scopeMenu.selection = 0;
    this._window.visible = true;
    this._window.activate();
  }
  updateOriginalColor(color) {
    this._originalPreview.setColor(color);
  }
  updateRoomColors(colors) {
    this._roomPalette.setColors(colors);
  }
  hide() {
    this._window.visible = false;
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  onApply = __name((event) => {
    if (this._controller.allowedColors.indexOf(this._color) >= 0) {
      this._controller.apply(this._color, this.scopeMenu.selection);
    }
  }, "onApply");
  onPaletteColor = __name((color) => {
    this._color = color >>> 0;
    this._preview.setColor(this._color);
    this._defaultPalette.selectedColor = this._color;
    this._roomPalette.selectedColor = this._color;
    if (this._controller.allowedColors.indexOf(this._color) >= 0) {
      this.applyButton.enable();
    } else {
      this.applyButton.disable();
    }
  }, "onPaletteColor");
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.closeButton.removeEventListener(WindowMouseEvent.CLICK, this.onClose);
      this.applyButton.removeEventListener(WindowMouseEvent.CLICK, this.onApply);
      this._preview.dispose();
      this._preview = null;
      this._originalPreview.dispose();
      this._originalPreview = null;
      this._defaultPalette.dispose();
      this._defaultPalette = null;
      this._roomPalette.dispose();
      this._roomPalette = null;
      this._colorItemTemplate.dispose();
      this._colorItemTemplate = null;
      this._window.dispose();
      this._window = null;
      this._controller = null;
    }
  }
  get closeButton() {
    return this._window.findChildByTag("close");
  }
  get applyButton() {
    return this._window.findChildByName("apply");
  }
  get scopeMenu() {
    return this._window.findChildByName("scope");
  }
  get originalPreviewContainer() {
    return this._window.findChildByName("original_preview_section");
  }
  get previewContainer() {
    return this._window.findChildByName("preview_section");
  }
  get defaultColors() {
    return this._window.findChildByName("default_colors");
  }
  get roomColors() {
    return this._window.findChildByName("room_colors");
  }
};
