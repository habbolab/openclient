var CollapseExpandSectionButtonPreset = class extends WiredUIPreset {
  static {
    __name(this, "CollapseExpandSectionButtonPreset");
  }
  _region;
  _callback = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(callback, t) {
    this._callback = callback;
    this._region = this._presetWiredStyle.createExpandCollapseSectionRegion();
    this.upArrow.visible = t;
    this.downArrow.visible = !t;
    this._region.addEventListener(WindowMouseEvent.CLICK, this.onButtonClicked);
  }
  get window() {
    return this._region;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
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
  onButtonClicked = __name((...e) => {
    let t = !this.isExpanded;
    this.upArrow.visible = t;
    this.downArrow.visible = !t;
    this._callback?.(t);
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
