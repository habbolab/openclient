var VariablePredicateListPreset = class VariablePredicateListPreset extends WiredUIPreset {
  constructor(userDefinedRoomEvents, presetManager, wiredStyle, claimedSourceId, title, emptyHintText) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
    this._claimedSourceId = claimedSourceId;
    this._emptyHintText = emptyHintText;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._hint = presetManager.createText(emptyHintText, textParam);
    this._counter = presetManager.createText("", new TextParam(TextParam.MODE_STRETCH));
    this._rows = [
      presetManager.createContextMenuConditionPreset(claimedSourceId, title, this._createRemoveHandler(0)),
      presetManager.createContextMenuConditionPreset(claimedSourceId + 4, title, this._createRemoveHandler(1)),
      presetManager.createContextMenuConditionPreset(claimedSourceId + 8, title, this._createRemoveHandler(2)),
    ];
    this._addButton = presetManager.createButton(
      "${wiredfurni.context_menu.conditions.add}",
      this.onAddCondition.bind(this),
    );
    this._content = presetManager.createSimpleListView(true, [
      this._hint,
      this._rows[0],
      this._rows[1],
      this._rows[2],
      this._addButton,
    ]);
    this._content.spacing = 5;
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._counter);
    this._section = presetManager.createSection(title, this._content, sectionParam);
    this.refresh();
  }
  static {
    __name(this, "VariablePredicateListPreset");
  }
  static MAX_CONDITION_COUNT = 3;
  _rows;
  _addButton;
  _hint;
  _counter;
  _content;
  _section;
  initialize(event) {
    for (let i = 0; i < VariablePredicateListPreset.MAX_CONDITION_COUNT; i++)
      this._rows[i].init(event, 1 + (this._claimedSourceId / 2 + i * 2) * 7);
    this.refresh();
  }
  condition(index) {
    return this._rows[index];
  }
  updateTargets(targets) {
    for (let row of this._rows) row.updateTargets(targets);
  }
  get validationError() {
    for (let row of this._rows) {
      let validationError = row.validationError;
      if (validationError != null) return validationError;
    }
    return null;
  }
  onAddCondition() {
    for (let i = 0; i < VariablePredicateListPreset.MAX_CONDITION_COUNT; i++) {
      let row = this._rows[i];
      if (!row.enabled) {
        row.reset();
        row.enabled = true;
        this.refresh();
        this._updateSourceContainers(i);
        this._roomEvents.wiredCtrl.resizeFrame();
        row.open();
        return;
      }
    }
  }
  _createRemoveHandler(index) {
    return () => {
      this._rows[index].reset();
      this.refresh();
      this._updateSourceContainers(index);
      this._roomEvents.wiredCtrl.resizeFrame();
    };
  }
  _updateSourceContainers(index) {
    let sourceId = this._claimedSourceId + index * 4;
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, sourceId);
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, sourceId + 1);
  }
  refresh() {
    let count = 0;
    for (let row of this._rows) {
      row.visible = row.enabled;
      if (row.enabled) {
        count++;
      }
    }
    this._addButton.visible = count < VariablePredicateListPreset.MAX_CONDITION_COUNT;
    this._hint.text = count === 0 ? this._emptyHintText : "${wiredfurni.context_menu.conditions.all}";
    this._counter.text = this.localizations.getLocalizationWithParams(
      "wiredfurni.context_menu.conditions.count",
      "",
      "count",
      String(count),
      "max",
      String(VariablePredicateListPreset.MAX_CONDITION_COUNT),
    );
    this._section.resize();
  }
  close() {
    for (let row of this._rows) row.close();
  }
  get window() {
    return this._section.window;
  }
  get childPresets() {
    return [this._section];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      super.dispose();
      this._rows.length = 0;
      this._addButton = null;
      this._hint = null;
      this._counter = null;
      this._content = null;
      this._section = null;
    }
  }
};
