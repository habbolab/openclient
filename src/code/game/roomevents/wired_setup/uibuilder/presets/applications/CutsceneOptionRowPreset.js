var CutsceneOptionRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "CutsceneOptionRowPreset");
  }
  _row;
  _text;
  _id;
  _removeRowButton;
  setupPreset(index, onRemove) {
    let presetManager = this._presetManager;
    let text = presetManager.createText(String(index + 1), new TextParam(TextParam.MODE_STRETCH, true));
    text.width = 20;
    this._text = presetManager.createTextInput(new TextInputParam("", 120, "${wired.ui.cutscene.option_text}"));
    this._id = presetManager.createTextInput(new TextInputParam("", 40, String(index + 1), 110, "a-zA-Z_0-9 "));
    this._removeRowButton = presetManager.createAssetButtonPreset(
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
        this._removeRowButton,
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
  getWiredConfiguration() {
    return new WiredUIOption(this._id.text, this._text.text);
  }
  set removeEnabled(enabled) {
    this._removeRowButton.disabled = !enabled;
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
