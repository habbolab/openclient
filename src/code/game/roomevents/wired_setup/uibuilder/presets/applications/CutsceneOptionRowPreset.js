var CutsceneOptionRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "CutsceneOptionRowPreset");
  }
  _row;
  _text;
  _id;
  _r780cdba7cd895a;
  setupPreset(index, onRemove) {
    let presetManager = this._presetManager;
    let text = presetManager.createText(String(index + 1), new TextParam(TextParam.MODE_STRETCH, true));
    text.width = 20;
    this._text = presetManager.createTextInput(new TextInputParam("", 120, "${wired.ui.cutscene.option_text}"));
    this._id = presetManager.createTextInput(new TextInputParam("", 40, String(index + 1), 110, "a-zA-Z_0-9 "));
    this._r780cdba7cd895a = presetManager.createAssetButtonPreset(
      "input_remove",
      "${wired.ui.cutscene.remove_option}",
      onRemove,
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
    this._id.addListener((text) => {
      let normalized = text.replaceAll(" ", "_").toLowerCase();
      if (text !== normalized) {
        this._id.text = normalized;
      }
    });
  }
  initialize(option) {
    this._text.text = option.text;
    this._id.text = option.id;
  }
  _ra319a1625a25c6() {
    return new WiredUIOption(this._id.text, this._text.text);
  }
  set _r70f14ec26f52a7(enabled) {
    this._r780cdba7cd895a.disabled = !enabled;
  }
  get window() {
    return this._row.window;
  }
  get childPresets() {
    return [this._row];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._row.resizeToWidth(width);
  }
};
