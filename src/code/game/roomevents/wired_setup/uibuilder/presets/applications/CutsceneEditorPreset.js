var CutsceneEditorPreset = class CutsceneEditorPreset extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "CutsceneEditorPreset");
  }
  static MAX_OPTION_COUNT = 20;
  _content;
  _identifierInput;
  _title;
  _rows = [];
  _addButton;
  _data;
  _count = 1;
  _editable = true;
  setupPreset() {
    let presetManager = this._presetManager;
    this._identifierInput = presetManager.createTextInput(new TextInputParam("", 40, "question1", -1, "a-zA-Z_0-9 "));
    this._title = presetManager.createTextInput(new TextInputParam("", 80, "${wired.ui.cutscene.default_title}"));
    this._identifierInput.addListener((text) => {
      let normalized = text.replaceAll(" ", "_").toLowerCase();
      if (text !== normalized) {
        this._identifierInput.text = normalized;
      }
    });
    let textParam = new TextParam(TextParam.MODE_STRETCH, true);
    let descriptionTextParam = new TextParam(TextParam.MODE_MULTILINE);
    descriptionTextParam.textColor = this._presetWiredStyle.softTextColor;
    let elements = [
      presetManager.createText("${wired.ui.cutscene.identifier}", textParam),
      this._identifierInput,
      presetManager.createText("${wired.ui.cutscene.identifier.description}", descriptionTextParam),
      presetManager.createSpacer(4),
      presetManager.createText("${wired.ui.title}", textParam),
      this._title,
      presetManager.createSpacer(4),
      presetManager.createText("${wired.ui.cutscene.options}", textParam),
    ];
    for (let i = 0; i < CutsceneEditorPreset.MAX_OPTION_COUNT; i++) {
      let row = presetManager.createCutsceneOptionRowPreset(i, () => this._removeOptionAt(i));
      this._rows.push(row);
      elements.push(row);
      row.visible = i === 0;
    }
    this._addButton = presetManager.createButton("${wired.ui.cutscene.add_option}", () => this.iconDisplayString());
    elements.push(this._addButton);
    this._content = presetManager.createSimpleListView(true, elements);
  }
  show(uiData) {
    this._data = uiData.clone();
    this._identifierInput.text = uiData.uiId;
    this._title.text = uiData.title;
    this._count = Math.max(1, Math.min(CutsceneEditorPreset.MAX_OPTION_COUNT, uiData.options.length));
    this._rows.forEach((row, index) => row.initialize(uiData.options[index] ?? new WiredUIOption()));
    this._refreshRows();
  }
  iconDisplayString() {
    if (!(!this._editable || this._count >= this._rows.length)) {
      this._rows[this._count++].initialize(new WiredUIOption());
      this._refreshRows();
    }
  }
  _removeOptionAt(index) {
    if (!(!this._editable || this._count <= 1)) {
      for (let i = index; i < this._count - 1; i++) this._rows[i].initialize(this._rows[i + 1].getWiredConfiguration());
      this._rows[--this._count].initialize(new WiredUIOption());
      this._refreshRows();
    }
  }
  _refreshRows() {
    this._rows.forEach((row, index) => {
      row.visible = index < this._count;
      row.removeEnabled = this._editable && this._count > 1;
    });
    this._addButton.visible = this._count < this._rows.length;
  }
  getWiredConfiguration() {
    let data = this._data.clone();
    data.uiId = this._identifierInput.text;
    data.title = this._title.text;
    data.options = this._rows.slice(0, this._count).map((row) => row.getWiredConfiguration());
    return data;
  }
  set editable(editable) {
    this._editable = editable;
    this._content.disabled = !editable;
    this._refreshRows();
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
};
