var HorizontalSectionListPreset = class extends WiredUIPreset {
  static {
    __name(this, "HorizontalSectionListPreset");
  }
  _list;
  _splitters;
  _childPresets;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(childPresets) {
    this._list = this._presetManager.createLayout("horizontal_list_view");
    this._list.spacing = 0;
    this._splitters = [];
    this._childPresets = childPresets;
    for (let i = 0; i < childPresets.length; i += 1) {
      let childPreset = childPresets[i];
      if (i > 0) {
        let splitterVerticalView = this._presetWiredStyle.createSplitterVerticalView();
        splitterVerticalView.setParamFlag(HabboWindowParam.USE_PARENT_GRAPHIC_CONTEXT, false);
        this._splitters.push(splitterVerticalView);
        this._list.addListItem(splitterVerticalView);
      }
      this._list.addListItem(childPreset.window);
    }
  }
  get window() {
    return this._list;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    let splitterWidth = this._splitters.length > 0 ? this._splitters[0].width : 0;
    let remainingWidth = width - this._splitters.length * splitterWidth;
    let dynamicCount = 0;
    for (let childPreset of this._childPresets)
      if (childPreset.hasStaticWidth()) {
        remainingWidth -= childPreset.staticWidth;
      } else {
        dynamicCount += 1;
      }
    let dynamicWidth = dynamicCount > 0 ? Math.max(0, Math.trunc(remainingWidth / dynamicCount)) : 0;
    let lastDynamicPreset = null;
    let maxHeight = 0;
    for (let childPreset of this._childPresets) {
      if (childPreset.hasStaticWidth()) {
        childPreset.resizeToWidth(childPreset.staticWidth);
      } else {
        lastDynamicPreset = childPreset;
        childPreset.resizeToWidth(dynamicWidth);
        remainingWidth -= dynamicWidth;
      }
      if (childPreset.window.height > maxHeight) {
        maxHeight = childPreset.window.height;
      }
    }
    if (remainingWidth > 0 && lastDynamicPreset != null) {
      lastDynamicPreset.resizeToWidth(dynamicWidth + remainingWidth);
      if (lastDynamicPreset.window.height > maxHeight) {
        maxHeight = lastDynamicPreset.window.height;
      }
    }
    for (let splitter of this._splitters) splitter.height = maxHeight + this._presetWiredStyle.sectionSpacing;
    this._list.height = maxHeight;
    this._list.width = width;
    this._list.arrangeListItems();
  }
  get childPresets() {
    return this._childPresets;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._list.dispose();
      this._list = null;
      this._childPresets = null;
      this._splitters = null;
    }
  }
};
