var IlluminaHeaderPreset = class extends HeaderPreset {
  static {
    __name(this, "IlluminaHeaderPreset");
  }
  _name1Preset;
  _name2Preset;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(
    name,
    holder,
    buttonMode,
    onApplySnapshot,
    onViewInMenu,
    onViewLogs,
    onOpenApiDocs,
    sourceTypeSelectorParam = null,
  ) {
    super.setupPreset(
      name,
      holder,
      buttonMode,
      onApplySnapshot,
      onViewInMenu,
      onViewLogs,
      onOpenApiDocs,
      sourceTypeSelectorParam,
    );
  }
  createTopHeaderElement_(name, holder) {
    let nameParts = this.getNameParts(name);
    let textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.fontSize = 11;
    this._name1Preset = this._presetManager.createText(nameParts[0], textParam);
    textParam = new TextParam(TextParam.MODE_MULTILINE, true);
    textParam.fontSize = this._presetWiredStyle.headerNameFontSize;
    textParam.textColor = 4802889;
    this._name2Preset = this._presetManager.createText(nameParts[1], textParam);
    let simpleListView = this._presetManager.createSimpleListView(true, [
      this._presetManager.createSpacing(true, 3),
      this._name1Preset,
      this._name2Preset,
    ]);
    simpleListView.spacing = -2;
    simpleListView.window.x = 3;
    return simpleListView;
  }
  getNameParts(name) {
    let nameParts = name.split(":", 2);
    for (; nameParts.length < 2;) nameParts.push("");
    for (; nameParts[1].indexOf(" ") === 0;) nameParts[1] = nameParts[1].substring(1);
    nameParts[0] = nameParts[0].toUpperCase();
    return nameParts;
  }
  updateName(name) {
    let nameParts = this.getNameParts(name);
    this._name1Preset.text = nameParts[0];
    this._name2Preset.text = nameParts[1];
    this.resizeToWidth(this._width);
  }
  dispose() {
    super.dispose();
    this._name1Preset = null;
    this._name2Preset = null;
  }
};
