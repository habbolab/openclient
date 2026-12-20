var AdvancedSettingsWrapperPreset = class extends WiredUIPreset {
  static {
    __name(this, "AdvancedSettingsWrapperPreset");
  }
  _container;
  _button = null;
  _centeredButton = null;
  _advancedList;
  _isExpanded = false;
  _alwaysExpanded = false;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(advancedItems, alwaysExpanded) {
    this._alwaysExpanded = alwaysExpanded;
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._container.spacing = this._presetWiredStyle.sectionSpacing;
    this._advancedList = this._presetManager.createSimpleListView(true, advancedItems);
    this._advancedList.spacing = this._presetWiredStyle.sectionSpacing;
    this._advancedList.backgroundColor = this._presetWiredStyle.advancedBackgroundColor;
    this.blendingBackgroundColor = this._presetWiredStyle.backgroundColor;
    if (alwaysExpanded) {
      this.expanded = true;
    } else {
      this._button = this._presetManager.createTextualButtonPreset(
        "${wiredfurni.params.sources.expand}",
        this.expandOrCollapse,
      );
      this._centeredButton = this._button.alignCenter();
      this._container.addListItem(this._centeredButton.window);
    }
  }
  set expanded(expanded) {
    if (this._isExpanded !== expanded && !(this._alwaysExpanded && this._isExpanded)) {
      this.expandOrCollapse();
    }
  }
  expandOrCollapse = __name(() => {
    if (this._isExpanded) {
      this._container.removeListItem(this._advancedList.window);
      this._isExpanded = false;
      this.blendingBackgroundColor = this._presetWiredStyle.backgroundColor;
    } else {
      this._container.addListItem(this._advancedList.window);
      this._isExpanded = true;
      this.blendingBackgroundColor = this._presetWiredStyle.advancedBackgroundColor;
    }
    if (this._button != null) {
      this._button.text = this._isExpanded
        ? "${wiredfurni.params.sources.collapse}"
        : "${wiredfurni.params.sources.expand}";
      this._centeredButton.resizeToWidth(this._container.width);
    }
  }, "expandOrCollapse");
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    if (this._centeredButton != null) {
      this._centeredButton.resizeToWidth(width);
    }
    this._advancedList.resizeToWidth(width);
  }
  get childPresets() {
    return this._centeredButton == null ? [this._advancedList] : [this._centeredButton, this._advancedList];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._button = null;
      this._centeredButton = null;
      this._advancedList = null;
    }
  }
};
