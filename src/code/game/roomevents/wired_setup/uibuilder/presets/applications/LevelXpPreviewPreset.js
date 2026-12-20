var LevelXpPreviewPreset = class LevelXpPreviewPreset extends WiredUIPreset {
  static {
    __name(this, "LevelXpPreviewPreset");
  }
  static MAX_XP_VALUE = 9223372036854776e3;
  _listViewPreset;
  _mainWindow;
  _previewLevels;
  _levelTexts;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(previewLevels) {
    this._previewLevels = previewLevels;
    this._levelTexts = [];
    let textPresets = [];
    let htmlTextParam = new HtmlTextParam(TextParam.MODE_STRETCH);
    for (let level of this._previewLevels) {
      let html = this._presetManager.createHtml(this.getText(level, "0"), htmlTextParam);
      this._levelTexts.push(html);
      textPresets.push(html);
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, textPresets);
    this._listViewPreset.spacing = 1;
    this._mainWindow = this._presetManager.createLayout("container_view");
    this._mainWindow.addChild(this._listViewPreset.window);
  }
  getText(level, xp) {
    return this._roomEvents.localization.getLocalizationWithParams(
      "wiredfurni.params.levelup.preview.entry",
      "",
      "lvl",
      `<font color="${this.yellowColorHex}">${level}</font>`,
      "xp",
      `<font color="${this.yellowColorHex}">${xp}</font>`,
    );
  }
  get yellowColorHex() {
    return RoomEventsUtil.uintToHexColor(this._presetWiredStyle.yellowTextColor);
  }
  setPreviewXps(previewXps) {
    for (let i = 0; i < this._previewLevels.length; i += 1) {
      let level = this._previewLevels[i];
      let text = "Unreachable level";
      if (i < previewXps.length) {
        let xp = previewXps[i];
        if (xp > LevelXpPreviewPreset.MAX_XP_VALUE) {
          text = "Out of bounds";
        } else {
          text = Math.round(xp).toString();
        }
      }
      this._levelTexts[i].text = this.getText(level, text);
    }
  }
  get previewLevels() {
    return this._previewLevels;
  }
  get window() {
    return this._mainWindow;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._mainWindow.width = width;
    this._listViewPreset.resizeToWidth(width);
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
