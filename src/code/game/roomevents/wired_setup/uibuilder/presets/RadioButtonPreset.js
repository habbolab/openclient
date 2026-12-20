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
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, last = false) {
    this._container = this._presetManager.createLayout("container_view");
    this._verticalList = this._presetManager.createLayout("vertical_list_view");
    this._horizontalList = this._presetManager.createLayout("horizontal_list_view");
    this._last = last;
    this._radioButton = this._presetWiredStyle.createRadioButtonView();
    if (e.text !== "") {
      this._textPreset = this._presetManager.createText(
        e.text,
        new TextParam(e.extra1 != null ? TextParam.MODE_STRETCH : TextParam.MODE_MULTILINE),
      );
    }
    if (e.iconAssetName != null && e.iconAssetName !== "") {
      this._iconPreset = this._presetManager.createBitmapWrapperPreset(this.resolveAssetFullName(e.iconAssetName));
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
    this._radioButton.name = RadioButtonPreset.OPTION_PREFIX + e.id;
    this._radioButton.id = e.id;
    this._horizontalList.addListItem(this._radioButton);
    if (this._iconPreset != null) {
      this._horizontalList.addListItem(this._iconPreset.window);
    }
    if (this._textPreset != null) {
      this._horizontalList.addListItem(this._textPreset.window);
    }
    this._horizontalList.spacing = this._presetWiredStyle.radioButtonSpacing;
    let extra1 = e.extra1;
    if (extra1 != null) {
      this._extra1 = extra1;
      this._horizontalList.addListItem(extra1.window);
    }
    this._verticalList.addListItem(this._horizontalList);
    this._verticalList.spacing = this._presetWiredStyle.optionExtraUnderSpacing;
    let extra2 = e.extra2;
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
  set text(e) {
    if (this._textPreset != null) {
      this._textPreset.text = e;
    }
  }
  onSelect = __name((...e) => {
    if (!this.disabled) {
      if (this._extra1 != null) {
        this._extra1.disabled = false;
      }
      if (this._extra2 != null) {
        this._extra2.disabled = false;
      }
    }
  }, "onSelect");
  onUnSelect = __name((...e) => {
    if (!this.disabled) {
      if (this._extra1 != null) {
        this._extra1.disabled = true;
      }
      if (this._extra2 != null) {
        this._extra2.disabled = true;
      }
    }
  }, "onUnSelect");
  set disabled(e) {
    super.disabled = e;
    if (!e) {
      if (this._radioButton.isSelected) {
        this.onSelect();
      } else {
        this.onUnSelect();
      }
    }
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._horizontalList.width = e;
    this._container.width = e;
    this._verticalList.width = e;
    if (this._textPreset != null && !this._textPreset.canStretch && this._extra1 != null)
      throw new Error("Illegal UI combination: could not determine width of text");
    if (this._textPreset != null && this._extra1 == null) {
      this._textPreset.resizeToWidth(e - this._textPreset.window.x);
    } else {
      if (this._textPreset != null) {
        this._textPreset.resizeToWidth(this._textPreset.width);
      }
    }
    if (this._extra1 != null) {
      this._extra1.resizeToWidth(e - this._extra1.window.x);
    }
    if (this._extra2 != null) {
      this._extra2.resizeToWidth(e - this._extra2.window.x);
    }
    let t = this._radioButton.height + this._radioButton.y;
    if (this._textPreset != null) {
      t = Math.max(t, this._textPreset.window.height + this._textPreset.window.y);
    }
    if (this._iconPreset != null) {
      t = Math.max(t, this._iconPreset.window.height + this._iconPreset.window.y);
    }
    if (this._extra1 != null && this._extra1.window.height > t) {
      let r = Math.trunc((this._extra1.window.height - t) / 2);
      this._radioButton.y = r;
      if (this._textPreset != null) {
        this._textPreset.window.y = r + this._presetWiredStyle.radioButtonYOffset;
      }
      if (this._iconPreset != null) {
        this._iconPreset.window.y = r + this._presetWiredStyle.radioButtonYOffset;
      }
      t = this._extra1.window.height;
    }
    this._horizontalList.height = t;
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
    let e = [];
    if (this._textPreset != null) {
      e.push(this._textPreset);
    }
    if (this._iconPreset != null) {
      e.push(this._iconPreset);
    }
    if (this._extra1 != null) {
      e.push(this._extra1);
    }
    if (this._extra2 != null) {
      e.push(this._extra2);
    }
    return e;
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
