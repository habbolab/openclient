var CutsceneOptionRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "CutsceneOptionRowPreset");
  }
  _row;
  _text;
  _id;
  _r780cdba7cd895a;
  setupPreset(e, t) {
    let presetManager = this._presetManager;
    let text = presetManager.createText(String(e + 1), new TextParam(TextParam.MODE_STRETCH, true));
    text.width = 20;
    this._text = presetManager.createTextInput(new TextInputParam("", 120, "${wired.ui.cutscene.option_text}"));
    this._id = presetManager.createTextInput(new TextInputParam("", 40, String(e + 1), 110, "a-zA-Z_0-9 "));
    this._r780cdba7cd895a = presetManager.createAssetButtonPreset(
      "input_remove",
      "${wired.ui.cutscene.remove_option}",
      t,
    );
    this._row = presetManager.createSimpleListView(
      false,
      [
        text,
        this._text,
        presetManager.createText("${wired.ui.cutscene.option_id}", new TextParam(TextParam.MODE_STRETCH)),
        this._id,
        this._r780cdba7cd895a,
      ],
      true,
    );
    this._id.addListener((s) => {
      let o = s.replaceAll(" ", "_").toLowerCase();
      if (s !== o) {
        this._id.text = o;
      }
    });
  }
  initialize(e) {
    this._text.text = e.text;
    this._id.text = e.id;
  }
  _ra319a1625a25c6() {
    return new WiredUIOption(this._id.text, this._text.text);
  }
  set _r70f14ec26f52a7(e) {
    this._r780cdba7cd895a.disabled = !e;
  }
  get window() {
    return this._row.window;
  }
  get childPresets() {
    return [this._row];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._row.resizeToWidth(e);
  }
};
