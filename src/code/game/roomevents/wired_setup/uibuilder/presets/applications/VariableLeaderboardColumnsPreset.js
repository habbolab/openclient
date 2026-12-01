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
  setupPreset(e) {
    this._onChange = e;
    let t = this._presetManager;
    let r = new TextParam(TextParam.MODE_MULTILINE);
    r.textColor = this._presetWiredStyle.softTextColor;
    this._columnTypeInfo = t.createText("${wiredfurni.params.variable_leaderboard.column_type_info}", r);
    this._columnTypeInfo.visible = false;
    this._countDropdown = t.createNamedDropdown(
      new DropdownParam("", [], (o) => this.onCountChanged(o)),
      "${wiredfurni.params.variable_leaderboard.columns.count}",
    );
    let a = new TextParam(TextParam.MODE_MULTILINE);
    a.textColor = this._presetWiredStyle.softTextColor;
    this._valueGuidance = t.createText("${wiredfurni.params.variable_leaderboard.value_unavailable}", a);
    let s = [this._countDropdown, this._valueGuidance];
    for (let o = 0; o < VariableLeaderboardColumnsPreset.MAX_COLUMNS; o++) {
      let d = t.createVariableLeaderboardColumnRowPreset(o, (c, f) => this.onRowChanged(c, f));
      d.visible = o < this._columnCount;
      this._rows.push(d);
      this._lastTypes.push(VariableLeaderboardColumnType.UNUSED);
      s.push(d);
    }
    s.push(this._columnTypeInfo);
    this._content = t.createSimpleListView(true, s);
  }
  initialize(e, t) {
    this._refreshing = true;
    this._valueChoicesAvailable = !!t;
    this._columnCount = e.length;
    this._countDropdown.reinit(this.countOptions(), this._columnCount);
    this._valueGuidance.visible = !this._valueChoicesAvailable;
    for (let r = 0; r < VariableLeaderboardColumnsPreset.MAX_COLUMNS; r++) {
      let a = r < e.length ? e[r] : this.defaultColumnFor(r);
      this._rows[r].initialize(a, this.columnTypeOptions(r), r === 0);
      this._rows[r].visible = r < this._columnCount;
      this._lastTypes[r] = a.type;
    }
    this.refreshOptions();
    this._refreshing = false;
  }
  get columns() {
    let e = [];
    for (let t = 0; t < this._columnCount; t++) e.push(this._rows[t].column);
    return e;
  }
  onCountChanged(e) {
    if (this._refreshing || e == null || e.id === this._columnCount) return;
    this._refreshing = true;
    let t = this._columnCount;
    for (let r = Math.min(t, e.id); r < Math.max(t, e.id); r++) {
      let a = this.defaultColumnFor(r);
      this._rows[r].initialize(a, this.columnTypeOptions(r), r === 0);
      this._lastTypes[r] = a.type;
    }
    this._columnCount = e.id;
    for (let r = 0; r < VariableLeaderboardColumnsPreset.MAX_COLUMNS; r++)
      this._rows[r].visible = r < this._columnCount;
    this.refreshOptions();
    this._refreshing = false;
    this.notifyChanged();
    this._roomEvents.wiredCtrl.resizeFrame();
  }
  onRowChanged(e, t) {
    if (this._refreshing || e.index >= this._columnCount) return;
    let r = this._columnTypeInfo.visible;
    this._refreshing = true;
    if (t && e.label === VariableLeaderboardColumnsPreset.defaultColumnLabel(this._lastTypes[e.index])) {
      e.label = VariableLeaderboardColumnsPreset.defaultColumnLabel(e.type);
    }
    if (t && e.width === VariableLeaderboardColumnData.defaultWidth(this._lastTypes[e.index])) {
      e.width = VariableLeaderboardColumnData.defaultWidth(e.type);
    }
    this._lastTypes[e.index] = e.type;
    this.refreshOptions();
    this._refreshing = false;
    this.notifyChanged();
    if (this._columnTypeInfo.visible !== r) {
      this._roomEvents.wiredCtrl.resizeFrame();
    }
  }
  notifyChanged() {
    this._onChange?.(this.columns);
  }
  refreshOptions() {
    let e = false;
    for (let t = 0; t < VariableLeaderboardColumnsPreset.MAX_COLUMNS; t++) {
      this._rows[t].refreshTypeOptions(this.columnTypeOptions(t), t === 0);
      if (
        t < this._columnCount &&
        (this._rows[t].type === VariableLeaderboardColumnType.TEXT_CONNECTION ||
          this._rows[t].type === VariableLeaderboardColumnType.LEVEL)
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
    for (let t = 1; t <= VariableLeaderboardColumnsPreset.MAX_COLUMNS; t++)
      e.push(new ExpandableDropdownOption(t, String(t)));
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
    for (let r = 0; r < t; r++) if (this._rows[r].type === e) return true;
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
