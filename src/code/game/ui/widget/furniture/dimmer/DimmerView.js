var DimmerView = class DimmerView {
  static {
    __name(this, "DimmerView");
  }
  static WINDOW_DEFAULT_X = 100;
  static WINDOW_DEFAULT_Y = 100;
  _window = null;
  _tabContext = null;
  _windowXML = null;
  _widget;
  _colorItemGrid = null;
  _alphaSlider = null;
  _selectedBrightness = 0;
  _selectedColor = 0;
  _hexColorInput = null;
  _selectedType = 0;
  constructor(e) {
    this._widget = e;
  }
  get selectedBrightness() {
    return this._selectedBrightness;
  }
  get selectedColor() {
    return this._selectedColor;
  }
  get selectedType() {
    return this._selectedType;
  }
  get dimmerLighting() {
    return this.lightingCheckbox?.isSelected ?? false;
  }
  get lightingCheckbox() {
    return this._window?.findChildByName("lighting_checkbox");
  }
  dispose() {
    this.hideInterface();
    this._widget = null;
  }
  showInterface() {
    if (this._window == null) {
      this.createWindow();
    }
    this.selectPreset(this._widget?.selectedPresetIndex ?? 0);
    this.update();
  }
  update() {
    if (this._window == null || this._widget == null) return;
    let e = this._window.findChildByName("hex_swatch");
    if (e != null) {
      e.color = (4278190080 | this._selectedColor) >>> 0;
    }
    let t = this._widget.isOn;
    let r = this._window.findChildByName("on_off_button");
    if (r != null) {
      r.caption = t ? "${widget.dimmer.button.off}" : "${widget.dimmer.button.on}";
    }
    let a = this._window.findChildByName("tabbedview");
    if (a != null) {
      a.visible = t;
    }
    let s = this._window.findChildByName("apply_button");
    if (s != null) {
      if (t && (this._hexColorInput == null || parseHexColor(this._hexColorInput.text) != null)) {
        s.enable();
      } else {
        s.disable();
      }
    }
    let o = this._window.findChildByName("off_border");
    if (o != null) {
      o.visible = !t;
    }
  }
  hideInterface() {
    this._widget?.removePreview();
    this._colorItemGrid?.dispose();
    this._colorItemGrid = null;
    this._alphaSlider?.dispose();
    this._alphaSlider = null;
    this._tabContext = null;
    this._hexColorInput = null;
    this._window?.dispose();
    this._window = null;
  }
  createWindow() {
    if (this._widget?.windowManager == null || this.windowXML == null) return;
    this._window = this._widget.windowManager.createWindow(
      "dimmerui_container",
      "",
      HabboWindowType.CONTAINER,
      HabboWindowStyle.DEFAULT,
      HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN | HabboWindowParam.INPUT_EVENT_PROCESSOR,
      new FlashRectangle(DimmerView.WINDOW_DEFAULT_X, DimmerView.WINDOW_DEFAULT_Y, 2, 2),
      null,
      0,
    );
    this._window?.buildFromXML(this.windowXML);
    this._hexColorInput = this._window?.findChildByName("hex_color");
    if (this._hexColorInput != null) {
      this._hexColorInput.maxChars = 7;
      this._hexColorInput.procedure = this.onHexColorChange;
    }
    let e = this._window?.findChildByName("hex_color_label");
    if (e != null) {
      e.caption = this._widget.localizations?.getLocalization("widget.color.hex", "Hex color") ?? "Hex color";
    }
    let t = this._window?.findChildByTag("close") ?? null;
    if (t != null) {
      t.procedure = this.onWindowClose;
    }
    t = this._window?.findChildByName("color_grid_container") ?? null;
    if (t != null) {
      let o = t.findChildByName("color_grid");
      if (o != null) {
        this._colorItemGrid = new DimmerViewColorGrid(this, o, this._widget.windowManager, this._widget.assets);
      }
    }
    t = this._window?.findChildByName("brightness_container") ?? null;
    if (t != null) {
      this._alphaSlider = new DimmerViewAlphaSlider(this, t, this._widget.assets);
    }
    this._tabContext = this._window?.findChildByName("tab_context");
    this.selectTab(this._widget?.selectedPresetIndex ?? 0);
    for (let o = 0; o < (this._tabContext?.numTabItems ?? 0); o++) {
      let d = this._tabContext?.getTabItemAt(o);
      d?.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      if (d != null) {
        d.procedure = this.onTabClick;
      }
    }
    t = this._window?.findChildByName("type_checkbox") ?? null;
    t?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.lightingCheckbox?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let r = this._window?.findChildByName("lighting_label");
    if (r != null) {
      let o = "Keep furniture lights unchanged";
      r.caption = this._widget.localizations?.getLocalization("widget.dimmer.preserve_lights", o) ?? o;
    }
    t = this._window?.findChildByName("apply_button") ?? null;
    t?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    t = this._window?.findChildByName("on_off_button") ?? null;
    t?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let a = this._window?.findChildByName("off_image");
    let s = this._widget.assets?.getAssetByName("dimmer_info");
    if (a != null && s != null) {
      a.bitmap = new BitmapData(a.width, a.height);
      let o = s.content;
      if (o != null) {
        a.bitmap.copyPixels(o, o.rect, new FlashPoint(0, 0));
      }
    }
  }
  onMouseEvent = __name((e) => {
    switch (e.target?.name ?? "") {
      case "type_checkbox": {
        let a = e.target;
        if (a == null) return;
        this.selectedType = a.isSelected ? 2 : 1;
        this._widget?.previewCurrentSetting();
        break;
      }
      case "apply_button":
        this._widget?.storeCurrentSetting(true);
        break;
      case "lighting_checkbox":
        this._widget?.previewCurrentSetting();
        break;
      case "cancel":
      case "close":
        this.hideInterface();
        break;
      case "on_off_button":
        this._widget?.changeRoomDimmerState();
        break;
    }
  }, "onMouseEvent");
  onTabClick = __name((e, t) => {
    if (e.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this._widget?.storeCurrentSetting(false);
      this.selectPreset(t.id);
    }
  }, "onTabClick");
  onWindowClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
  selectPreset(e) {
    if (this._widget?.presets == null || e < 0 || e >= this._widget.presets.length) return;
    this._widget.selectedPresetIndex = e;
    let t = this._widget.presets[e];
    if (t == null) return;
    this.selectTab(e);
    this._selectedBrightness = t.light;
    this._alphaSlider?.setValue(this._selectedBrightness);
    this.setColor(t.color);
    let r = this.lightingCheckbox;
    if (r != null) {
      r.isSelected = t.dimmerLighting;
    }
    this.update();
    this.selectedType = t.type;
    this._widget.previewCurrentSetting();
  }
  selectTab(e) {
    let t = this._tabContext?.getTabItemAt(e);
    if (t != null) {
      this._tabContext?.selector?.setSelected(t);
    }
  }
  get windowXML() {
    if (this._windowXML != null) return this._windowXML;
    let e = this._widget?.assets?.getAssetByName("dimmer_ui");
    return e?.content == null ? null : ((this._windowXML = e.content), this._windowXML);
  }
  get colors() {
    return this._widget?.colors ?? [];
  }
  set selectedType(e) {
    if (e !== 1 && e !== 2) return;
    this._selectedType = e;
    let t = this._window?.findChildByName("type_checkbox");
    if (t != null) {
      if (e === 2) {
        t.select();
      } else {
        t.unselect();
      }
    }
    if (this._alphaSlider != null) {
      this._alphaSlider.min = this._widget?.minLights[e - 1] ?? 0;
    }
  }
  set selectedColorIndex(e) {
    let t = this.colors[e];
    if (t != null) {
      this.setColor(t);
      this.update();
      this._widget?.previewCurrentSetting();
    }
  }
  setColor(e) {
    this._selectedColor = e;
    this._colorItemGrid?.setSelectedColorIndex(this.colors.indexOf(e));
    if (this._hexColorInput != null) {
      this._hexColorInput.text = formatHexColor(e);
    }
  }
  onHexColorChange = __name((e) => {
    if (!(e instanceof WindowEvent) || e.type !== WindowEvent.WINDOW_EVENT_CHANGE || this._hexColorInput == null)
      return;
    let t = parseHexColor(this._hexColorInput.text);
    if (t != null) {
      this._selectedColor = t;
      this._colorItemGrid?.setSelectedColorIndex(this.colors.indexOf(t));
      this._widget?.previewCurrentSetting();
    }
    this.update();
  }, "onHexColorChange");
  set selectedBrightness(e) {
    this._selectedBrightness = e;
    this._alphaSlider?.setValue(e);
    this._widget?.previewCurrentSetting();
  }
};
