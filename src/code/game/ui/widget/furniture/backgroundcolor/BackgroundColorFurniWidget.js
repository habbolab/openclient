var BackgroundColorFurniWidget = class BackgroundColorFurniWidget extends RoomWidgetBase {
  static {
    __name(this, "BackgroundColorFurniWidget");
  }
  static PARAMETER_HUE = "hue";
  static PARAMETER_SATURATION = "saturation";
  static PARAMETER_LIGHTNESS = "lightness";
  _window = null;
  _hexColorInput = null;
  _furniId = 0;
  _sliders = [];
  _hue = 0;
  _saturation = 0;
  _lightness = 0;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection = null, localizationManager = null) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.handler.widget = this;
  }
  get handler() {
    return this._handler;
  }
  dispose() {
    this.destroyWindow();
    super.dispose();
  }
  open(furniId, t, r, a) {
    this._furniId = furniId;
    this._hue = Math.max(t, 0);
    this._saturation = Math.max(r, 0);
    this._lightness = Math.max(a, 0);
    this.createWindow();
    this.updateSliders();
    this.renderColorPreview();
    this.updateColorPreviewBitmap();
  }
  setParameterCallback(e, t) {
    switch (e) {
      case BackgroundColorFurniWidget.PARAMETER_HUE:
        this._hue = t;
        break;
      case BackgroundColorFurniWidget.PARAMETER_SATURATION:
        this._saturation = t;
        break;
      case BackgroundColorFurniWidget.PARAMETER_LIGHTNESS:
        this._lightness = t;
        break;
    }
    this.renderColorPreview();
    this.updateColorPreviewBitmap();
  }
  createWindow() {
    if (this._window != null) return;
    let content = this.assets?.getAssetByName("background_color_ui_xml")?.content;
    if (content == null || ((this._window = this.windowManager?.buildFromXML(content)), this._window == null)) return;
    this._window.procedure = this.windowProcedure;
    this._window.center();
    this._hexColorInput = this._window.findChildByName("hex_color");
    if (this._hexColorInput != null) {
      this._hexColorInput.maxChars = 7;
      this._hexColorInput.procedure = this.onHexColorChange;
    }
    let childByName = this._window.findChildByName("hex_color_label");
    if (childByName != null) {
      childByName.caption = this.localizations?.getLocalization("widget.color.hex", "Hex color") ?? "Hex color";
    }
    this._sliders.push(
      new BackgroundColorWidgetSlider(
        this,
        BackgroundColorFurniWidget.PARAMETER_HUE,
        this._window.findChildByName("hue_container"),
        this._hue,
      ),
    );
    this._sliders.push(
      new BackgroundColorWidgetSlider(
        this,
        BackgroundColorFurniWidget.PARAMETER_SATURATION,
        this._window.findChildByName("saturation_container"),
        this._saturation,
      ),
    );
    this._sliders.push(
      new BackgroundColorWidgetSlider(
        this,
        BackgroundColorFurniWidget.PARAMETER_LIGHTNESS,
        this._window.findChildByName("lightness_container"),
        this._lightness,
      ),
    );
  }
  destroyWindow() {
    for (let e of this._sliders) e.dispose();
    this._sliders = [];
    this._hexColorInput = null;
    if (this._window != null) {
      this._window.findChildByName("color_preview_bitmap")?.bitmap?.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
  updateColorPreviewBitmap() {
    if (this._window == null) return;
    let childByName = this._window.findChildByName("color_preview_bitmap");
    if (childByName == null) return;
    let bitmap = childByName.bitmap ?? new BitmapData(childByName.width, childByName.height, false);
    bitmap.fillRect(bitmap.rect, 4278190080 | this.color);
    if (childByName.bitmap == null) {
      childByName.bitmap = bitmap;
    } else {
      childByName.invalidate();
    }
  }
  get color() {
    return ColorConverter.hslToRGB(
      ((this._hue & 255) << 16) + ((this._saturation & 255) << 8) + (this._lightness & 255),
    );
  }
  updateSliders() {
    this._sliders[0]?.setValue(this._hue);
    this._sliders[1]?.setValue(this._saturation);
    this._sliders[2]?.setValue(this._lightness);
  }
  renderColorPreview() {
    if (this._hexColorInput != null) {
      this._hexColorInput.text = formatHexColor(this.color);
    }
    this._window?.findChildByName("apply_button")?.enable();
  }
  onHexColorChange = __name((e) => {
    if (!(e instanceof WindowEvent) || e.type !== WindowEvent.WINDOW_EVENT_CHANGE || this._hexColorInput == null)
      return;
    let t = parseHexColor(this._hexColorInput.text);
    let childByName = this._window?.findChildByName("apply_button");
    if (t == null) {
      childByName?.disable();
      return;
    }
    let a = ColorConverter.rgbToHSL(t);
    this._hue = (a >> 16) & 255;
    this._saturation = (a >> 8) & 255;
    this._lightness = a & 255;
    this.updateSliders();
    this.updateColorPreviewBitmap();
    childByName?.enable();
  }, "onHexColorChange");
  windowProcedure = __name((e, t) => {
    if (!(t == null || e.type !== WindowMouseEvent.CLICK))
      switch (t.name) {
        case "apply_button":
          if (this._hexColorInput == null || parseHexColor(this._hexColorInput.text) != null) {
            this.handler.container?.connection?.send(
              new SetRoomBackgroundColorDataComposer(this._furniId, this._hue, this._saturation, this._lightness),
            );
          }
          break;
        case "on_off_button":
          this.handler.container?.connection?.send(new UseFurnitureMessageComposer(this._furniId));
          break;
        case "header_button_close":
          this.destroyWindow();
          break;
      }
  }, "windowProcedure");
};
