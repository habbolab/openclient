var VariableNameSection = class extends AbstractSectionPreset {
  static {
    __name(this, "VariableNameSection");
  }
  _name;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._name = this._presetManager.createTextInput(new TextInputParam("", 40));
    this._name.addListener(this.onPlaceholderChange);
    this.initializeSection(this.l("variables.variable_name"), this._name);
  }
  onPlaceholderChange = __name((placeholder) => {
    let text = this._name.text;
    let normalized = placeholder.split(" ").join("_").toLowerCase();
    if (text !== normalized) {
      this._name.text = normalized;
    }
  }, "onPlaceholderChange");
  set variableName(variableName) {
    this._name.text = variableName;
    this.onPlaceholderChange(variableName);
  }
  get variableName() {
    return this._name.text.split(" ").join("_").toLowerCase();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._name = null;
    }
  }
};
