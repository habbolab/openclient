var UsageWarningSection = class extends AbstractSectionPreset {
  static {
    __name(this, "UsageWarningSection");
  }
  _warningTextPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(text) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.redTextColor;
    this._warningTextPreset = this._presetManager.createText(text, textParam);
    this.initializeSection(this.l("general_box_warning"), this._warningTextPreset, SectionParam.EXPANDED);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._warningTextPreset = null;
    }
  }
};
