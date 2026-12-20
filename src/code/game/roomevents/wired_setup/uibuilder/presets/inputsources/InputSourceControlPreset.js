var InputSourceControlPreset = class extends WiredUIPreset {
  static {
    __name(this, "InputSourceControlPreset");
  }
  _presetContainer;
  _listViewPreset;
  _textPreset;
  _textWrapper;
  _picker;
  _leftButton;
  _rightButton;
  _layoutRefreshCallback = null;
  _furniPicking1Button = null;
  _furniPicking2Button = null;
  setupPreset(sourceType, id, enableFurniPicking = false) {
    let presetManager = this._presetManager;
    let presetWiredStyle = this._presetWiredStyle;
    this._picker = new WiredInputSourcePicker(this._roomEvents, sourceType | 0, id | 0);
    this._leftButton = presetManager.createIconButtonPreset("left", () => {
      this._picker.onChangeInputSource(false);
      this.updateUI();
    });
    this._textPreset = presetManager.createText(
      "",
      new TextParam(TextParam.MODE_MULTILINE, false, 0, false, TextFieldAutoSize.CENTER),
    );
    this._textWrapper = this._textPreset.staticHeight(presetWiredStyle.inputSourceListMinHeight);
    this._rightButton = presetManager.createIconButtonPreset("right", () => {
      this._picker.onChangeInputSource(true);
      this.updateUI();
    });
    this._listViewPreset = presetManager.createSimpleListView(
      false,
      [this._leftButton, this._textWrapper, this._rightButton],
      true,
    );
    this._listViewPreset.minHeight = presetWiredStyle.inputSourceListMinHeight;
    this._listViewPreset.spacing = presetWiredStyle.LRContainerSpacing;
    this._presetContainer = presetManager.createPaddedContainerPreset(
      this._listViewPreset,
      presetWiredStyle.LRContainerMargin,
      presetWiredStyle.LRContainerTopBottomPadding,
      presetWiredStyle.LRContainerMargin,
      presetWiredStyle.LRContainerTopBottomPadding,
    );
    this.centerTextVertically();
    if (enableFurniPicking) {
      this._furniPicking1Button = presetManager.createMiniAssetIconButtonPreset(
        "furni_picks_1",
        "${wiredfurni.params.furni_picking.tooltip}",
        () => {
          this._roomEvents.wiredCtrl.activeFurniPicks = 1;
        },
      );
      this._furniPicking2Button = presetManager.createMiniAssetIconButtonPreset(
        "furni_picks_2",
        "${wiredfurni.params.furni_picking.tooltip}",
        () => {
          this._roomEvents.wiredCtrl.activeFurniPicks = 2;
        },
      );
    }
  }
  refresh(triggerable, defaultElement) {
    this._picker.refreshContainer(triggerable, defaultElement);
    this.updateUI();
  }
  updateUI() {
    this.disabled = this._picker.disabled;
    this._leftButton.disabled = this._picker.isButtonsDisabled;
    this._rightButton.disabled = this._picker.isButtonsDisabled;
    this._textPreset.text = this._picker.selectedText;
    if (this._furniPicking1Button != null && this._furniPicking2Button != null)
      switch (
        ((this._furniPicking1Button.disabled = this._picker.disabled),
        (this._furniPicking2Button.disabled = this._picker.disabled),
        this._picker.stuffPickingSpecialMode)
      ) {
        case WiredInputSourcePicker.STUFF_PICKING_MODE_1:
          this._furniPicking1Button.visible = true;
          this._furniPicking2Button.visible = false;
          this._furniPicking1Button.selected = this._roomEvents.wiredCtrl.activeFurniPicks === 1;
          break;
        case WiredInputSourcePicker.STUFF_PICKING_MODE_2:
          this._furniPicking1Button.visible = false;
          this._furniPicking2Button.visible = true;
          this._furniPicking2Button.selected = this._roomEvents.wiredCtrl.activeFurniPicks === 2;
          break;
        default:
          this._furniPicking1Button.visible = false;
          this._furniPicking2Button.visible = false;
      }
    if (this._layoutRefreshCallback != null) {
      this._layoutRefreshCallback();
    } else {
      this._listViewPreset.resize();
    }
    this.centerTextVertically();
  }
  centerTextVertically() {
    this._textPreset.window.y = ((this._textWrapper.window.height - this._textPreset.window.height) / 2) | 0;
  }
  activeFurniPicksChanged() {
    if (this._furniPicking1Button?.visible) {
      this._furniPicking1Button.selected = this._roomEvents.wiredCtrl.activeFurniPicks === 1;
    } else {
      if (this._furniPicking2Button?.visible) {
        this._furniPicking2Button.selected = this._roomEvents.wiredCtrl.activeFurniPicks === 2;
      }
    }
  }
  changeMergedType(sourceType) {
    this._picker.sourceType = sourceType | 0;
    this.updateUI();
  }
  get baseSourceType() {
    return this._picker.sourceType;
  }
  get id() {
    return this._picker.id;
  }
  get usesNonDefaultSelection() {
    return this._picker.usesNonDefaultSelection;
  }
  get hasMeaningfulSelection() {
    return this._picker.hasMeaningfulSelection;
  }
  get dualPickHeaderOptions() {
    return this._furniPicking1Button == null || this._furniPicking2Button == null
      ? []
      : [this._furniPicking1Button, this._furniPicking2Button];
  }
  set layoutRefreshCallback(layoutRefreshCallback) {
    this._layoutRefreshCallback = layoutRefreshCallback;
  }
  get window() {
    return this._presetContainer.window;
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._presetContainer.resizeToWidth(expectedWidth | 0);
    this.centerTextVertically();
  }
  get childPresets() {
    return [this._presetContainer];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._picker.dispose();
      this._picker = null;
      this._presetContainer = null;
      this._listViewPreset = null;
      this._textPreset = null;
      this._textWrapper = null;
      this._leftButton = null;
      this._rightButton = null;
      this._furniPicking1Button = null;
      this._furniPicking2Button = null;
      this._layoutRefreshCallback = null;
    }
  }
};
