var IlluminaHeaderPreset = class extends HeaderPreset {
  static {
    __name(this, "IlluminaHeaderPreset");
  }
  _name1Preset;
  _name2Preset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s, o, d, c = null) {
    super.setupPreset(e, t, r, a, s, o, d, c);
  }
  createTopHeaderElement_(e, t) {
    let r = this.getNameParts(e);
    let a = new TextParam(TextParam.MODE_MULTILINE, true);
    a.fontSize = 11;
    this._name1Preset = this._presetManager.createText(r[0], a);
    a = new TextParam(TextParam.MODE_MULTILINE, true);
    a.fontSize = this._presetWiredStyle.headerNameFontSize;
    a.textColor = 4802889;
    this._name2Preset = this._presetManager.createText(r[1], a);
    let s = this._presetManager.createSimpleListView(true, [
      this._presetManager.createSpacing(true, 3),
      this._name1Preset,
      this._name2Preset,
    ]);
    s.spacing = -2;
    s.window.x = 3;
    return s;
  }
  getNameParts(e) {
    let t = e.split(":", 2);
    for (; t.length < 2;) t.push("");
    for (; t[1].indexOf(" ") === 0;) t[1] = t[1].substring(1);
    t[0] = t[0].toUpperCase();
    return t;
  }
  updateName(e) {
    let t = this.getNameParts(e);
    this._name1Preset.text = t[0];
    this._name2Preset.text = t[1];
    this.resizeToWidth(this._width);
  }
  dispose() {
    super.dispose();
    this._name1Preset = null;
    this._name2Preset = null;
  }
};
