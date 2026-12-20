var VariableLeaderboardColumnRowPreset = class VariableLeaderboardColumnRowPreset extends WiredUIPreset {
  static {
    __name(this, "VariableLeaderboardColumnRowPreset");
  }
  _index = 0;
  _onChange = null;
  _typePicker;
  _labelInput;
  _columnWidthDropdown;
  _row;
  _refreshing = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, onChange) {
    this._index = e | 0;
    this._onChange = onChange;
    let presetManager = this._presetManager;
    this._typePicker = presetManager.createDropdown(new DropdownParam("", [], (event) => this.onTypeChanged(event)));
    this._labelInput = presetManager.createTextInput(
      new TextInputParam(
        "",
        VariableLeaderboardConfigCodec.MAX_COLUMN_LABEL_LENGTH,
        "${wiredfurni.params.variable_leaderboard.column_name}",
        -1,
        null,
        true,
        null,
        false,
      ),
    );
    this._labelInput.addListener((event) => this.onLabelChanged(event));
    this._columnWidthDropdown = presetManager.createDropdown(
      new DropdownParam(
        "",
        VariableLeaderboardColumnRowPreset.widthOptions(),
        (event) => this.onWidthChanged(event),
        "",
        82,
      ),
    );
    this._row = presetManager.createSimpleListView(
      false,
      [this._typePicker, this._labelInput, this._columnWidthDropdown],
      true,
    );
  }
  initialize(variableLeaderboardColumnData, t, r) {
    this._refreshing = true;
    this._typePicker.reinit(t, variableLeaderboardColumnData.type);
    this._typePicker.disabled = !!r;
    this._labelInput.text = variableLeaderboardColumnData.label;
    this._columnWidthDropdown.reinit(
      VariableLeaderboardColumnRowPreset.widthOptions(),
      variableLeaderboardColumnData.width,
    );
    this._refreshing = false;
  }
  refreshTypeOptions(e, t) {
    this._refreshing = true;
    this._typePicker.reinit(e, this._typePicker.selectedId);
    this._typePicker.disabled = !!t;
    this._refreshing = false;
  }
  get column() {
    return new VariableLeaderboardColumnData(this.type, this.label, this.width);
  }
  get index() {
    return this._index;
  }
  get type() {
    return this._typePicker.selectedId;
  }
  get label() {
    return this._labelInput.text;
  }
  set label(e) {
    this._refreshing = true;
    this._labelInput.text = e;
    this._refreshing = false;
  }
  get width() {
    return this._columnWidthDropdown.selectedId;
  }
  set width(e) {
    this._refreshing = true;
    this._columnWidthDropdown.selectedId = e | 0;
    this._refreshing = false;
  }
  onTypeChanged(expandableDropdownOption) {
    if (!this._refreshing && expandableDropdownOption != null) {
      this._onChange?.(this, true);
    }
  }
  onLabelChanged(event) {
    if (!this._refreshing) {
      this._onChange?.(this, false);
    }
  }
  onWidthChanged(expandableDropdownOption) {
    if (!this._refreshing && expandableDropdownOption != null) {
      this._onChange?.(this, false);
    }
  }
  static widthOptions() {
    return [
      new ExpandableDropdownOption(
        VariableLeaderboardColumnData.WIDTH_SMALL,
        "${wiredfurni.params.variable_leaderboard.column_width.small}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardColumnData.WIDTH_MEDIUM,
        "${wiredfurni.params.variable_leaderboard.column_width.medium}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardColumnData.WIDTH_LARGE,
        "${wiredfurni.params.variable_leaderboard.column_width.large}",
      ),
      new ExpandableDropdownOption(
        VariableLeaderboardColumnData.WIDTH_XL,
        "${wiredfurni.params.variable_leaderboard.column_width.xl}",
      ),
    ];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._row.resizeToWidth(e);
  }
  get window() {
    return this._row.window;
  }
  get childPresets() {
    return [this._row];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._onChange = null;
      this._typePicker = this._labelInput = this._columnWidthDropdown = this._row = null;
    }
  }
};
