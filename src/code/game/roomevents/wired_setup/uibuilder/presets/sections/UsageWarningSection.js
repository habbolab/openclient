var UsageWarningSection = class extends AbstractSectionPreset {
  static {
    __name(this, "UsageWarningSection");
  }
  _warningTextPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    let t = new TextParam(TextParam.MODE_MULTILINE);
    t.textColor = this._presetWiredStyle.redTextColor;
    this._warningTextPreset = this._presetManager.createText(e, t);
    this.initializeSection(this.l("general_box_warning"), this._warningTextPreset, SectionParam.EXPANDED);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._warningTextPreset = null;
    }
  }
};
