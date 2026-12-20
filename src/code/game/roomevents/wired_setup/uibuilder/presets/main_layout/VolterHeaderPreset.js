var VolterHeaderPreset = class extends HeaderPreset {
  static {
    __name(this, "VolterHeaderPreset");
  }
  _titleText;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s, o, d, c = null) {
    super.setupPreset(e, t, r, a, s, o, d, c);
  }
  createTopHeaderElement_(e, t) {
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.fontSize = this._presetWiredStyle.headerNameFontSize;
    this._titleText = this._presetManager.createText(e, textParam);
    return this._presetManager.createSimpleListView(false, [
      this._presetManager.createBitmapWrapperPreset(`wired_type_icons_icon_${t.getKey()}`),
      this._titleText,
    ]);
  }
  updateName(e) {
    this._titleText.text = e;
    this.resizeToWidth(this._width);
  }
  dispose() {
    super.dispose();
    this._titleText = null;
  }
};
