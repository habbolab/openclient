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
  constructor(widget) {
    this._widget = widget;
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
    let childByName = this._window.findChildByName("hex_swatch");
    if (childByName != null) {
      childByName.color = (4278190080 | this._selectedColor) >>> 0;
    }
    let isOn = this._widget.isOn;
    let childByName2 = this._window.findChildByName("on_off_button");
    if (childByName2 != null) {
      childByName2.caption = isOn ? "${widget.dimmer.button.off}" : "${widget.dimmer.button.on}";
    }
    let childByName3 = this._window.findChildByName("tabbedview");
    if (childByName3 != null) {
      childByName3.visible = isOn;
    }
    let applyButton = this._window.findChildByName("apply_button");
    if (applyButton != null) {
      if (isOn && (this._hexColorInput == null || parseHexColor(this._hexColorInput.text) != null)) {
        applyButton.enable();
      } else {
        applyButton.disable();
      }
    }
    let offBorder = this._window.findChildByName("off_border");
    if (offBorder != null) {
      offBorder.visible = !isOn;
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
    let childByName = this._window?.findChildByName("hex_color_label");
    if (childByName != null) {
      childByName.caption = this._widget.localizations?.getLocalization("widget.color.hex", "Hex color") ?? "Hex color";
    }
    let element = this._window?.findChildByTag("close") ?? null;
    if (element != null) {
      element.procedure = this.onWindowClose;
    }
    element = this._window?.findChildByName("color_grid_container") ?? null;
    if (element != null) {
      let childByName = element.findChildByName("color_grid");
      if (childByName != null) {
        this._colorItemGrid = new DimmerViewColorGrid(
          this,
          childByName,
          this._widget.windowManager,
          this._widget.assets,
        );
      }
    }
    element = this._window?.findChildByName("brightness_container") ?? null;
    if (element != null) {
      this._alphaSlider = new DimmerViewAlphaSlider(this, element, this._widget.assets);
    }
    this._tabContext = this._window?.findChildByName("tab_context");
    this.selectTab(this._widget?.selectedPresetIndex ?? 0);
    for (let i = 0; i < (this._tabContext?.numTabItems ?? 0); i++) {
      let tabItem = this._tabContext?.getTabItemAt(i);
      tabItem?.setParamFlag(HabboWindowParam.INPUT_EVENT_PROCESSOR, true);
      if (tabItem != null) {
        tabItem.procedure = this.onTabClick;
      }
    }
    element = this._window?.findChildByName("type_checkbox") ?? null;
    element?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    this.lightingCheckbox?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let childByName2 = this._window?.findChildByName("lighting_label");
    if (childByName2 != null) {
      let defaultCaption = "Keep furniture lights unchanged";
      childByName2.caption =
        this._widget.localizations?.getLocalization("widget.dimmer.preserve_lights", defaultCaption) ?? defaultCaption;
    }
    element = this._window?.findChildByName("apply_button") ?? null;
    element?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    element = this._window?.findChildByName("on_off_button") ?? null;
    element?.addEventListener(WindowMouseEvent.CLICK, this.onMouseEvent);
    let childByName3 = this._window?.findChildByName("off_image");
    let assetByName = this._widget.assets?.getAssetByName("dimmer_info");
    if (childByName3 != null && assetByName != null) {
      childByName3.bitmap = new BitmapData(childByName3.width, childByName3.height);
      let content = assetByName.content;
      if (content != null) {
        childByName3.bitmap.copyPixels(content, content.rect, new FlashPoint(0, 0));
      }
    }
  }
  onMouseEvent = __name((event) => {
    switch (event.target?.name ?? "") {
      case "type_checkbox": {
        let target = event.target;
        if (target == null) return;
        this.selectedType = target.isSelected ? 2 : 1;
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
  onTabClick = __name((event, target) => {
    if (event.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this._widget?.storeCurrentSetting(false);
      this.selectPreset(target.id);
    }
  }, "onTabClick");
  onWindowClose = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hideInterface();
    }
  }, "onWindowClose");
  selectPreset(index) {
    if (this._widget?.presets == null || index < 0 || index >= this._widget.presets.length) return;
    this._widget.selectedPresetIndex = index;
    let preset = this._widget.presets[index];
    if (preset == null) return;
    this.selectTab(index);
    this._selectedBrightness = preset.light;
    this._alphaSlider?.setValue(this._selectedBrightness);
    this.setColor(preset.color);
    let lightingCheckbox = this.lightingCheckbox;
    if (lightingCheckbox != null) {
      lightingCheckbox.isSelected = preset.dimmerLighting;
    }
    this.update();
    this.selectedType = preset.type;
    this._widget.previewCurrentSetting();
  }
  selectTab(index) {
    let tabItem = this._tabContext?.getTabItemAt(index);
    if (tabItem != null) {
      this._tabContext?.selector?.setSelected(tabItem);
    }
  }
  get windowXML() {
    if (this._windowXML != null) return this._windowXML;
    let assetByName = this._widget?.assets?.getAssetByName("dimmer_ui");
    return assetByName?.content == null ? null : ((this._windowXML = assetByName.content), this._windowXML);
  }
  get colors() {
    return this._widget?.colors ?? [];
  }
  set selectedType(selectedType) {
    if (selectedType !== 1 && selectedType !== 2) return;
    this._selectedType = selectedType;
    let childByName = this._window?.findChildByName("type_checkbox");
    if (childByName != null) {
      if (selectedType === 2) {
        childByName.select();
      } else {
        childByName.unselect();
      }
    }
    if (this._alphaSlider != null) {
      this._alphaSlider.min = this._widget?.minLights[selectedType - 1] ?? 0;
    }
  }
  set selectedColorIndex(index) {
    let color = this.colors[index];
    if (color != null) {
      this.setColor(color);
      this.update();
      this._widget?.previewCurrentSetting();
    }
  }
  setColor(selectedColor) {
    this._selectedColor = selectedColor;
    this._colorItemGrid?.setSelectedColorIndex(this.colors.indexOf(selectedColor));
    if (this._hexColorInput != null) {
      this._hexColorInput.text = formatHexColor(selectedColor);
    }
  }
  onHexColorChange = __name((event) => {
    if (
      !(event instanceof WindowEvent) ||
      event.type !== WindowEvent.WINDOW_EVENT_CHANGE ||
      this._hexColorInput == null
    )
      return;
    let color = parseHexColor(this._hexColorInput.text);
    if (color != null) {
      this._selectedColor = color;
      this._colorItemGrid?.setSelectedColorIndex(this.colors.indexOf(color));
      this._widget?.previewCurrentSetting();
    }
    this.update();
  }, "onHexColorChange");
  set selectedBrightness(selectedBrightness) {
    this._selectedBrightness = selectedBrightness;
    this._alphaSlider?.setValue(selectedBrightness);
    this._widget?.previewCurrentSetting();
  }
};
