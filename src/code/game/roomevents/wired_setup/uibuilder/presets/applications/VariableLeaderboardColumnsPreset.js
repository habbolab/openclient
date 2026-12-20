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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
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
    let guidanceTextParam = new TextParam(TextParam.MODE_MULTILINE);
    guidanceTextParam.textColor = this._presetWiredStyle.softTextColor;
    this._valueGuidance = presetManager.createText(
      "${wiredfurni.params.variable_leaderboard.value_unavailable}",
      guidanceTextParam,
    );
    let presets = [this._countDropdown, this._valueGuidance];
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      let variableLeaderboardColumnRowPreset = presetManager.createVariableLeaderboardColumnRowPreset(
        i,
        (rowPreset, typeChanged) => this.onRowChanged(rowPreset, typeChanged),
      );
      variableLeaderboardColumnRowPreset.visible = i < this._columnCount;
      this._rows.push(variableLeaderboardColumnRowPreset);
      this._lastTypes.push(VariableLeaderboardColumnType.UNUSED);
      presets.push(variableLeaderboardColumnRowPreset);
    }
    presets.push(this._columnTypeInfo);
    this._content = presetManager.createSimpleListView(true, presets);
  }
  initialize(columns, valueChoicesAvailable) {
    this._refreshing = true;
    this._valueChoicesAvailable = !!valueChoicesAvailable;
    this._columnCount = columns.length;
    this._countDropdown.reinit(this.countOptions(), this._columnCount);
    this._valueGuidance.visible = !this._valueChoicesAvailable;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      let columnData = i < columns.length ? columns[i] : this.defaultColumnFor(i);
      this._rows[i].initialize(columnData, this.columnTypeOptions(i), i === 0);
      this._rows[i].visible = i < this._columnCount;
      this._lastTypes[i] = columnData.type;
    }
    this.refreshOptions();
    this._refreshing = false;
  }
  get columns() {
    let columns = [];
    for (let i = 0; i < this._columnCount; i++) columns.push(this._rows[i].column);
    return columns;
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
      let defaultColumn = this.defaultColumnFor(i);
      this._rows[i].initialize(defaultColumn, this.columnTypeOptions(i), i === 0);
      this._lastTypes[i] = defaultColumn.type;
    }
    this._columnCount = expandableDropdownOption.id;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++)
      this._rows[i].visible = i < this._columnCount;
    this.refreshOptions();
    this._refreshing = false;
    this.notifyChanged();
    this._roomEvents.wiredCtrl.resizeFrame();
  }
  onRowChanged(variableLeaderboardColumnRowPreset, typeChanged) {
    if (this._refreshing || variableLeaderboardColumnRowPreset.index >= this._columnCount) return;
    let visible = this._columnTypeInfo.visible;
    this._refreshing = true;
    if (
      typeChanged &&
      variableLeaderboardColumnRowPreset.label ===
        VariableLeaderboardColumnsPreset.defaultColumnLabel(this._lastTypes[variableLeaderboardColumnRowPreset.index])
    ) {
      variableLeaderboardColumnRowPreset.label = VariableLeaderboardColumnsPreset.defaultColumnLabel(
        variableLeaderboardColumnRowPreset.type,
      );
    }
    if (
      typeChanged &&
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
    let typeInfoVisible = false;
    for (let i = 0; i < VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++) {
      this._rows[i].refreshTypeOptions(this.columnTypeOptions(i), i === 0);
      if (
        i < this._columnCount &&
        (this._rows[i].type === VariableLeaderboardColumnType.TEXT_CONNECTION ||
          this._rows[i].type === VariableLeaderboardColumnType.LEVEL)
      ) {
        typeInfoVisible = true;
      }
    }
    this._columnTypeInfo.visible = typeInfoVisible;
    this._countDropdown.reinit(this.countOptions(), this._columnCount);
  }
  columnTypeOptions(columnIndex) {
    return (
      columnIndex === 0
        ? [VariableLeaderboardColumnType.USERNAME]
        : [
            VariableLeaderboardColumnType.VALUE,
            VariableLeaderboardColumnType.TEXT_CONNECTION,
            VariableLeaderboardColumnType.LAST_UPDATE,
            VariableLeaderboardColumnType.CREATION,
            VariableLeaderboardColumnType.LEVEL,
          ]
    ).map((columnType) => VariableLeaderboardColumnsPreset.columnTypeOption(columnType));
  }
  countOptions() {
    let options = [];
    for (let i = 1; i <= VariableLeaderboardColumnsPreset.MAX_COLUMNS; i++)
      options.push(new ExpandableDropdownOption(i, String(i)));
    return options;
  }
  defaultColumnFor(columnIndex) {
    if (columnIndex === 0)
      return new VariableLeaderboardColumnData(
        VariableLeaderboardColumnType.USERNAME,
        VariableLeaderboardColumnsPreset.defaultColumnLabel(VariableLeaderboardColumnType.USERNAME),
        VariableLeaderboardColumnData.WIDTH_XL,
      );
    for (let columnType of [
      VariableLeaderboardColumnType.VALUE,
      VariableLeaderboardColumnType.TEXT_CONNECTION,
      VariableLeaderboardColumnType.LAST_UPDATE,
      VariableLeaderboardColumnType.CREATION,
      VariableLeaderboardColumnType.LEVEL,
    ])
      if (!this.isColumnTypeUsedBefore(columnType, columnIndex))
        return new VariableLeaderboardColumnData(
          columnType,
          VariableLeaderboardColumnsPreset.defaultColumnLabel(columnType),
          VariableLeaderboardColumnData.defaultWidth(columnType),
        );
    return new VariableLeaderboardColumnData(
      VariableLeaderboardColumnType.LAST_UPDATE,
      VariableLeaderboardColumnsPreset.defaultColumnLabel(VariableLeaderboardColumnType.LAST_UPDATE),
      VariableLeaderboardColumnData.WIDTH_MEDIUM,
    );
  }
  isColumnTypeUsedBefore(columnType, columnIndex) {
    for (let i = 0; i < columnIndex; i++) if (this._rows[i].type === columnType) return true;
    return false;
  }
  static columnTypeOption(columnType) {
    return new ExpandableDropdownOption(columnType, this.columnTypeLabel(columnType));
  }
  static defaultColumnLabel(columnType) {
    switch (columnType) {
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
  static columnTypeLabel(columnType) {
    switch (columnType) {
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
    return String(columnType | 0);
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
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
