var CollapseExpandSectionButtonPreset = class extends WiredUIPreset {
  static {
    __name(this, "CollapseExpandSectionButtonPreset");
  }
  _region;
  _callback = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(callback, expanded) {
    this._callback = callback;
    this._region = this._presetWiredStyle.createExpandCollapseSectionRegion();
    this.upArrow.visible = expanded;
    this.downArrow.visible = !expanded;
    this._region.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
  }
  get window() {
    return this._region;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._region.width;
  }
  get isExpanded() {
    return this.upArrow.visible;
  }
  onButtonClicked = __name((...args) => {
    let expanded = !this.isExpanded;
    this.upArrow.visible = expanded;
    this.downArrow.visible = !expanded;
    this._callback?.(expanded);
  }, "onButtonClicked");
  get upArrow() {
    return this._region.findChildByName("up_arrow");
  }
  get downArrow() {
    return this._region.findChildByName("down_arrow");
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._region.dispose();
      this._region = null;
      this._callback = null;
    }
  }
};
