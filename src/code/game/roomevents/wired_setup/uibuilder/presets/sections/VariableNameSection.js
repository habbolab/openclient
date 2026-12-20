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
  onPlaceholderChange = __name((e) => {
    let text = this._name.text;
    let r = e.split(" ").join("_").toLowerCase();
    if (text !== r) {
      this._name.text = r;
    }
  }, "onPlaceholderChange");
  set variableName(e) {
    this._name.text = e;
    this.onPlaceholderChange(e);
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
