var LevelXpPreviewPreset = class LevelXpPreviewPreset extends WiredUIPreset {
  static {
    __name(this, "LevelXpPreviewPreset");
  }
  static MAX_XP_VALUE = 9223372036854776e3;
  _listViewPreset;
  _mainWindow;
  _previewLevels;
  _levelTexts;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(previewLevels) {
    this._previewLevels = previewLevels;
    this._levelTexts = [];
    let t = [];
    let htmlTextParam = new HtmlTextParam(TextParam.MODE_STRETCH);
    for (let a of this._previewLevels) {
      let html = this._presetManager.createHtml(this.getText(a, "0"), htmlTextParam);
      this._levelTexts.push(html);
      t.push(html);
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, t);
    this._listViewPreset.spacing = 1;
    this._mainWindow = this._presetManager.createLayout("container_view");
    this._mainWindow.addChild(this._listViewPreset.window);
  }
  getText(e, t) {
    return this._roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.params.levelup.preview.entry",
      "",
      "lvl",
      `<font color="${this.yellowColorHex}">${e}</font>`,
      "xp",
      `<font color="${this.yellowColorHex}">${t}</font>`,
    );
  }
  get yellowColorHex() {
    return RoomEventsUtil.uintToHexColor(this._presetWiredStyle.yellowTextColor);
  }
  setPreviewXps(e) {
    for (let i = 0; i < this._previewLevels.length; i += 1) {
      let r = this._previewLevels[i];
      let a = "Unreachable level";
      if (i < e.length) {
        let s = e[i];
        if (s > LevelXpPreviewPreset.MAX_XP_VALUE) {
          a = "Out of bounds";
        } else {
          a = Math.round(s).toString();
        }
      }
      this._levelTexts[i].text = this.getText(r, a);
    }
  }
  get previewLevels() {
    return this._previewLevels;
  }
  get window() {
    return this._mainWindow;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._mainWindow.width = e;
    this._listViewPreset.resizeToWidth(e);
    this._mainWindow.height = this._listViewPreset.window.height;
  }
  get childPresets() {
    return [this._listViewPreset];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._mainWindow.dispose();
      this._mainWindow = null;
      this._listViewPreset = null;
      this._previewLevels = null;
      this._levelTexts = null;
    }
  }
};
