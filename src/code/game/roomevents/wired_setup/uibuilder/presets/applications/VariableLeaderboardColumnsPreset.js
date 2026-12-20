var VariableLeaderboardColumnsPreset = class VariableLeaderboardColumnsPreset extends WiredUIPreset {
  static {
    __name(this, "VariableLeaderboardColumnsPreset");
  }
  static MAX_COLUMNS = 4;
  _onChange = null;
  _columnTypeInfo;
  _countDropdown;
  _valueGuidance;
  _rows = [];
  _lastTypes = [];
  _content;
  _columnCount = 2;
  _valueChoicesAvailable = false;
  _refreshing = false;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(onChange) {
    this._onChange = onChange;
    let presetManager = this._presetManager;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = this._presetWiredStyle.softTextColor;
    this._columnTypeInfo = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.column_type_info}",
      textParam,
    );
    this._columnTypeInfo.visible = false;
    this._countDropdown = presetManager.createNamedDropdown(
      new DropdownParam("", [], (event) => this.onCountChanged(event)),
      "${wiredfurni.params.variable_leaderboard.columns.count}",
    );
    let textParam2 = new TextParam(TextParam.MODE_MULTILINE);
    textParam2.textColor = this._presetWiredStyle.softTextColor;
    this._valueGuidance = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.value_unavailable}",
      textParam2,
    );
    let s = [this._countDropdown, this._valueGuidance];
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      let variableLeaderboardColumnRowPreset = presetManager.createVariableLeaderboardColumnRowPreset(i, (c, f) =>
        this.onRowChanged(c, f),
      );
      variableLeaderboardColumnRowPreset.visible = i < this._columnCount;
      this._rows.push(variableLeaderboardColumnRowPreset);
      this._lastTypes.push(VariableLeaderboardColumnType.UNUSED);
      s.push(variableLeaderboardColumnRowPreset);
    }
    s.push(this._columnTypeInfo);
    this._content = presetManager.createSimpleListView(true, s);
  }
  initialize(e, t) {
    this._refreshing = true;
    this._valueChoicesAvailable = !!t;
    this._columnCount = e.length;
    this._countDropdown.reinit(this.countOptions(), this._columnCount);
    this._valueGuidance.visible = !this._valueChoicesAvailable;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      let a = i < e.length ? e[i] : this.defaultColumnFor(i);
      this._rows[i].initialize(a, this.columnTypeOptions(i), i === 0);
      this._rows[i].visible = i < this._columnCount;
      this._lastTypes[i] = a.type;
    }
    this.refreshOptions();
    this._refreshing = false;
  }
  get columns() {
    let e = [];
    for (let i = 0; i < this._columnCount; i++) e.push(this._rows[i].column);
    return e;
  }
  onCountChanged(expandableDropdownOption) {
    if (this._refreshing || expandableDropdownOption == null || expandableDropdownOption.id === this._columnCount)
      return;
    this._refreshing = true;
    let columnCount = this._columnCount;
    for (
      let i = Math.min(columnCount, expandableDropdownOption.id);
      i < Math.max(columnCount, expandableDropdownOption.id);
      i++
    ) {
      let a = this.defaultColumnFor(i);
      this._rows[i].initialize(a, this.columnTypeOptions(i), i === 0);
      this._lastTypes[i] = a.type;
    }
    this._columnCount = expandableDropdownOption.id;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++)
      this._rows[i].visible = i < this._columnCount;
    this.refreshOptions();
    this._refreshing = false;
    this.notifyChanged();
    this._roomEvents.wiredCtrl.resizeFrame();
  }
  onRowChanged(variableLeaderboardColumnRowPreset, t) {
    if (this._refreshing || variableLeaderboardColumnRowPreset.index >= this._columnCount) return;
    let visible = this._columnTypeInfo.visible;
    this._refreshing = true;
    if (
      t &&
      variableLeaderboardColumnRowPreset.label ===
        VariableLeaderboardColumnsPreset.defaultColumnLabel(this._lastTypes[variableLeaderboardColumnRowPreset.index])
    ) {
      variableLeaderboardColumnRowPreset.label = VariableLeaderboardColumnsPreset.defaultColumnLabel(
        variableLeaderboardColumnRowPreset.type,
      );
    }
    if (
      t &&
      variableLeaderboardColumnRowPreset.width ===
        VariableLeaderboardColumnData.defaultWidth(this._lastTypes[variableLeaderboardColumnRowPreset.index])
    ) {
      variableLeaderboardColumnRowPreset.width = VariableLeaderboardColumnData.defaultWidth(
        variableLeaderboardColumnRowPreset.type,
      );
    }
    this._lastTypes[variableLeaderboardColumnRowPreset.index] = variableLeaderboardColumnRowPreset.type;
    this.refreshOptions();
    this._refreshing = false;
    this.notifyChanged();
    if (this._columnTypeInfo.visible !== visible) {
      this._roomEvents.wiredCtrl.resizeFrame();
    }
  }
  notifyChanged() {
    this._onChange?.(this.columns);
  }
  refreshOptions() {
    let e = false;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      this._rows[i].refreshTypeOptions(this.columnTypeOptions(i), i === 0);
      if (
        i < this._columnCount &&
        (this._rows[i].type === VariableLeaderboardColumnType.TEXT_CONNECTION ||
          this._rows[i].type === VariableLeaderboardColumnType.LEVEL)
      ) {
        e = true;
      }
    }
    this._columnTypeInfo.visible = e;
    this._countDropdown.reinit(this.countOptions(), this._columnCount);
  }
  columnTypeOptions(e) {
    return (
      e === 0
        ? [VariableLeaderboardColumnType.USERNAME]
        : [
            VariableLeaderboardColumnType.VALUE,
            VariableLeaderboardColumnType.TEXT_CONNECTION,
            VariableLeaderboardColumnType.LAST_UPDATE,
            VariableLeaderboardColumnType.CREATION,
            VariableLeaderboardColumnType.LEVEL,
          ]
    ).map((t) => VariableLeaderboardColumnsPreset.columnTypeOption(t));
  }
  countOptions() {
    let e = [];
    for (let i = 1; i <= VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++)
      e.push(new ExpandableDropdownOption(i, String(i)));
    return e;
  }
  defaultColumnFor(e) {
    if (e === 0)
      return new VariableLeaderboardColumnData(
        VariableLeaderboardColumnType.USERNAME,
        VariableLeaderboardColumnsPreset.defaultColumnLabel(VariableLeaderboardColumnType.USERNAME),
        VariableLeaderboardColumnData.WIDTH_XL,
      );
    for (let t of [
      VariableLeaderboardColumnType.VALUE,
      VariableLeaderboardColumnType.TEXT_CONNECTION,
      VariableLeaderboardColumnType.LAST_UPDATE,
      VariableLeaderboardColumnType.CREATION,
      VariableLeaderboardColumnType.LEVEL,
    ])
      if (!this.isColumnTypeUsedBefore(t, e))
        return new VariableLeaderboardColumnData(
          t,
          VariableLeaderboardColumnsPreset.defaultColumnLabel(t),
          VariableLeaderboardColumnData.defaultWidth(t),
        );
    return new VariableLeaderboardColumnData(
      VariableLeaderboardColumnType.LAST_UPDATE,
      VariableLeaderboardColumnsPreset.defaultColumnLabel(VariableLeaderboardColumnType.LAST_UPDATE),
      VariableLeaderboardColumnData.WIDTH_MEDIUM,
    );
  }
  isColumnTypeUsedBefore(e, t) {
    for (let i = 0; i < t; i++) if (this._rows[i].type === e) return true;
    return false;
  }
  static columnTypeOption(e) {
    return new ExpandableDropdownOption(e, this.columnTypeLabel(e));
  }
  static defaultColumnLabel(e) {
    switch (e) {
      case VariableLeaderboardColumnType.USERNAME:
        return "Username";
      case VariableLeaderboardColumnType.VALUE:
        return "Value";
      case VariableLeaderboardColumnType.LAST_UPDATE:
        return "Last update";
      case VariableLeaderboardColumnType.CREATION:
        return "Creation";
      case VariableLeaderboardColumnType.LEVEL:
        return "Level";
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return "Text";
    }
    return "Column";
  }
  static columnTypeLabel(e) {
    switch (e) {
      case VariableLeaderboardColumnType.USERNAME:
        return "${wiredfurni.params.variable_leaderboard.column.username}";
      case VariableLeaderboardColumnType.VALUE:
        return "${wiredfurni.params.variable_leaderboard.column.value}";
      case VariableLeaderboardColumnType.LAST_UPDATE:
        return "${wiredfurni.params.variable_leaderboard.column.last_update}";
      case VariableLeaderboardColumnType.CREATION:
        return "${wiredfurni.params.variable_leaderboard.column.creation}";
      case VariableLeaderboardColumnType.LEVEL:
        return "${wiredfurni.params.variable_leaderboard.column.level}";
      case VariableLeaderboardColumnType.TEXT_CONNECTION:
        return "${wiredfurni.params.variable_leaderboard.column.text_connection}";
    }
    return String(e | 0);
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._onChange = null;
      this._columnTypeInfo =
        this._countDropdown =
        this._valueGuidance =
        this._rows =
        this._lastTypes =
        this._content =
          null;
    }
  }
};
