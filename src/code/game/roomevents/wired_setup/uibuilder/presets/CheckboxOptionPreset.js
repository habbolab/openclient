var CheckboxOptionPreset = class extends WiredUIPreset {
  static {
    __name(this, "CheckboxOptionPreset");
  }
  _container;
  _verticalList;
  _horizontalList;
  _checkbox_;
  _textPreset = null;
  _iconPreset = null;
  _extra1 = null;
  _extra2 = null;
  _last = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(option, last = false) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._verticalList = this._presetManager.createLayout("vertical_list_view");
    this._horizontalList = this._presetManager.createLayout("horizontal_list_view");
    this._last = last;
    this._checkbox_ = this._presetWiredStyle.createCheckboxView();
    if (option.text !== "") {
      this._textPreset = this._presetManager.createText(
        option.text,
        new TextParam(option.extra1 != null ? TextParam.MODE_STRETCH : TextParam.MODE_MULTILINE),
      );
    }
    if (option.iconAssetName != null && option.iconAssetName !== "") {
      this._iconPreset = this._presetManager.createBitmapWrapperPreset(this.resolveAssetFullName(option.iconAssetName));
    }
    if (this._presetWiredStyle.checkboxYOffset > 0) {
      if (this._textPreset != null) {
        this._textPreset.window.y = this._presetWiredStyle.checkboxYOffset;
      }
      if (this._iconPreset != null) {
        this._iconPreset.window.y = this._presetWiredStyle.checkboxYOffset;
      }
    } else {
      if (this._presetWiredStyle.checkboxYOffset < 0) {
        this._checkbox_.y = -this._presetWiredStyle.checkboxYOffset;
      }
    }
    this._checkbox_.id = option.id;
    this._horizontalList.addListItem(this._checkbox_);
    if (this._iconPreset != null) {
      this._horizontalList.addListItem(this._iconPreset.window);
    }
    if (this._textPreset != null) {
      this._horizontalList.addListItem(this._textPreset.window);
    }
    this._horizontalList.spacing = this._presetWiredStyle.checkboxSpacing;
    let extra1 = option.extra1;
    if (extra1 != null) {
      this._extra1 = extra1;
      this._horizontalList.addListItem(extra1.window);
    }
    this._verticalList.addListItem(this._horizontalList);
    this._verticalList.spacing = this._presetWiredStyle.optionExtraUnderSpacing;
    let extra2 = option.extra2;
    if (extra2 != null) {
      this._extra2 = extra2;
      this._verticalList.addListItem(extra2.window);
      extra2.window.x = this._presetWiredStyle.optionExtraUnderLeftMargin;
    }
    if (this._extra1 != null || this._extra2 != null) {
      this._checkbox_.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelect);
      this._checkbox_.addEventListener(WindowEvent.WINDOW_EVENT_UNSELECTED, this.onUnSelect);
      this.onUnSelect();
    }
    this._container.addChild(this._verticalList);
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
      if (this.selected) {
        this.onSelect();
      } else {
        this.onUnSelect();
      }
    }
  }
  get disabled() {
    return super.disabled;
  }
  set selected(isSelected) {
    RoomEventsUtil.select(this._checkbox_, isSelected);
  }
  get selected() {
    return this._checkbox_.isSelected;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this._verticalList.width = width;
    this._horizontalList.width = width;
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
    let contentHeight = this._checkbox_.height + this._checkbox_.y;
    if (this._textPreset != null) {
      contentHeight = Math.max(contentHeight, this._textPreset.window.height + this._textPreset.window.y);
    }
    if (this._iconPreset != null) {
      contentHeight = Math.max(contentHeight, this._iconPreset.window.height + this._iconPreset.window.y);
    }
    if (this._extra1 != null && this._extra1.window.height > contentHeight) {
      let centerOffset = Math.trunc((this._extra1.window.height - contentHeight) / 2);
      this._checkbox_.y = centerOffset;
      if (this._textPreset != null) {
        this._textPreset.window.y = centerOffset + this._presetWiredStyle.checkboxYOffset;
      }
      if (this._iconPreset != null) {
        this._iconPreset.window.y = centerOffset + this._presetWiredStyle.checkboxYOffset;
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
  get window() {
    return this._container;
  }
  get checkbox() {
    return this._checkbox_;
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
      this._checkbox_ = null;
      this._extra1 = null;
      this._extra2 = null;
    }
  }
};
