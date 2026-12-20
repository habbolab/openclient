var RadioButtonPreset = class RadioButtonPreset extends WiredUIPreset {
  static {
    __name(this, "RadioButtonPreset");
  }
  static OPTION_PREFIX = "option_";
  _container;
  _verticalList;
  _horizontalList;
  _textPreset = null;
  _iconPreset = null;
  _radioButton;
  _layoutRowIndex = -1;
  _layoutColumnIndex = -1;
  _spanRemainingWidth = false;
  _extra1 = null;
  _extra2 = null;
  _last = false;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(radioButtonParam, last = false) {
    this._container = this._presetManager.createLayout("container_view");
    this._verticalList = this._presetManager.createLayout("vertical_list_view");
    this._horizontalList = this._presetManager.createLayout("horizontal_list_view");
    this._last = last;
    this._radioButton = this._presetWiredStyle.createRadioButtonView();
    if (radioButtonParam.text !== "") {
      this._textPreset = this._presetManager.createText(
        radioButtonParam.text,
        new TextParam(radioButtonParam.extra1 != null ? TextParam.MODE_STRETCH : TextParam.MODE_MULTILINE),
      );
    }
    if (radioButtonParam.iconAssetName != null && radioButtonParam.iconAssetName !== "") {
      this._iconPreset = this._presetManager.createBitmapWrapperPreset(
        this.resolveAssetFullName(radioButtonParam.iconAssetName),
      );
    }
    if (this._presetWiredStyle.radioButtonYOffset > 0) {
      if (this._textPreset != null) {
        this._textPreset.window.y = this._presetWiredStyle.radioButtonYOffset;
      }
      if (this._iconPreset != null) {
        this._iconPreset.window.y = this._presetWiredStyle.radioButtonYOffset;
      }
    } else {
      if (this._presetWiredStyle.radioButtonYOffset < 0) {
        this._radioButton.y = -this._presetWiredStyle.radioButtonYOffset;
      }
    }
    this._radioButton.name = RadioButtonPreset.OPTION_PREFIX + radioButtonParam.id;
    this._radioButton.id = radioButtonParam.id;
    this._horizontalList.addListItem(this._radioButton);
    if (this._iconPreset != null) {
      this._horizontalList.addListItem(this._iconPreset.window);
    }
    if (this._textPreset != null) {
      this._horizontalList.addListItem(this._textPreset.window);
    }
    this._horizontalList.spacing = this._presetWiredStyle.radioButtonSpacing;
    let extra1 = radioButtonParam.extra1;
    if (extra1 != null) {
      this._extra1 = extra1;
      this._horizontalList.addListItem(extra1.window);
    }
    this._verticalList.addListItem(this._horizontalList);
    this._verticalList.spacing = this._presetWiredStyle.optionExtraUnderSpacing;
    let extra2 = radioButtonParam.extra2;
    if (extra2 != null) {
      this._extra2 = extra2;
      this._verticalList.addListItem(extra2.window);
      extra2.window.x = this._presetWiredStyle.optionExtraUnderLeftMargin;
    }
    if (this._extra1 != null || this._extra2 != null) {
      this._radioButton.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelect);
      this._radioButton.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnSelect);
      this.onUnSelect();
    }
    this._container.addChild(this._verticalList);
  }
  set text(text) {
    if (this._textPreset != null) {
      this._textPreset.text = text;
    }
  }
  onSelect = __name((...args) => {
    if (!this.disabled) {
      if (this._extra1 != null) {
        this._extra1.disabled = false;
      }
      if (this._extra2 != null) {
        this._extra2.disabled = false;
      }
    }
  }, "onSelect");
  onUnSelect = __name((...args) => {
    if (!this.disabled) {
      if (this._extra1 != null) {
        this._extra1.disabled = true;
      }
      if (this._extra2 != null) {
        this._extra2.disabled = true;
      }
    }
  }, "onUnSelect");
  set disabled(disabled) {
    super.disabled = disabled;
    if (!disabled) {
      if (this._radioButton.isSelected) {
        this.onSelect();
      } else {
        this.onUnSelect();
      }
    }
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._horizontalList.width = width;
    this._container.width = width;
    this._verticalList.width = width;
    if (this._textPreset != null && !this._textPreset.canStretch && this._extra1 != null)
      throw new Error("Illegal UI combination: could not determine width of text");
    if (this._textPreset != null && this._extra1 == null) {
      this._textPreset.resizeToWidth(width - this._textPreset.window.x);
    } else {
      if (this._textPreset != null) {
        this._textPreset.resizeToWidth(this._textPreset.width);
      }
    }
    if (this._extra1 != null) {
      this._extra1.resizeToWidth(width - this._extra1.window.x);
    }
    if (this._extra2 != null) {
      this._extra2.resizeToWidth(width - this._extra2.window.x);
    }
    let contentHeight = this._radioButton.height + this._radioButton.y;
    if (this._textPreset != null) {
      contentHeight = Math.max(contentHeight, this._textPreset.window.height + this._textPreset.window.y);
    }
    if (this._iconPreset != null) {
      contentHeight = Math.max(contentHeight, this._iconPreset.window.height + this._iconPreset.window.y);
    }
    if (this._extra1 != null && this._extra1.window.height > contentHeight) {
      let offsetY = Math.trunc((this._extra1.window.height - contentHeight) / 2);
      this._radioButton.y = offsetY;
      if (this._textPreset != null) {
        this._textPreset.window.y = offsetY + this._presetWiredStyle.radioButtonYOffset;
      }
      if (this._iconPreset != null) {
        this._iconPreset.window.y = offsetY + this._presetWiredStyle.radioButtonYOffset;
      }
      contentHeight = this._extra1.window.height;
    }
    this._horizontalList.height = contentHeight;
    if (this._last) {
      this._container.height = this._verticalList.height;
    } else {
      this._container.height = Math.max(
        this._verticalList.height + this._presetWiredStyle.minimumOptionSpacing,
        this._presetWiredStyle.minimumOptionHeight,
      );
    }
  }
  get radioButton() {
    return this._radioButton;
  }
  set layoutRowIndex(layoutRowIndex) {
    this._layoutRowIndex = layoutRowIndex;
  }
  get layoutRowIndex() {
    return this._layoutRowIndex;
  }
  set layoutColumnIndex(layoutColumnIndex) {
    this._layoutColumnIndex = layoutColumnIndex;
  }
  get layoutColumnIndex() {
    return this._layoutColumnIndex;
  }
  set spanRemainingWidth(spanRemainingWidth) {
    this._spanRemainingWidth = spanRemainingWidth;
  }
  get spanRemainingWidth() {
    return this._spanRemainingWidth;
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    let presets = [];
    if (this._textPreset != null) {
      presets.push(this._textPreset);
    }
    if (this._iconPreset != null) {
      presets.push(this._iconPreset);
    }
    if (this._extra1 != null) {
      presets.push(this._extra1);
    }
    if (this._extra2 != null) {
      presets.push(this._extra2);
    }
    return presets;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._verticalList = null;
      this._horizontalList = null;
      this._textPreset = null;
      this._iconPreset = null;
      this._radioButton = null;
      this._extra1 = null;
      this._extra2 = null;
    }
  }
};
