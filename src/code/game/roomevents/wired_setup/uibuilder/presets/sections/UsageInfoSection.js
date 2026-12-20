var UsageInfoSection = class extends AbstractSectionPreset {
  static {
    __name(this, "UsageInfoSection");
  }
  _info;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(text, collapsed = false, title = null) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._info = this._presetManager.createText(text, textParam);
    if (title == null) {
      title = this.l("general_box_info");
    }
    this.initializeSection(title, this._info, collapsed ? SectionParam.COLLAPSED : SectionParam.EXPANDED);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._info = null;
    }
  }
};
