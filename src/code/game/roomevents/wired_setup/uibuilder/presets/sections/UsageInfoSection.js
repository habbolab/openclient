var UsageInfoSection = class extends AbstractSectionPreset {
  static {
    __name(this, "UsageInfoSection");
  }
  _info;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t = false, r = null) {
    let a = new TextParam(TextParam.MODE_MULTILINE);
    a.textColor = this._presetWiredStyle.softTextColor;
    this._info = this._presetManager.createText(e, a);
    if (r == null) {
      r = this.l("general_box_info");
    }
    this.initializeSection(r, this._info, t ? SectionParam.COLLAPSED : SectionParam.EXPANDED);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._info = null;
    }
  }
};
