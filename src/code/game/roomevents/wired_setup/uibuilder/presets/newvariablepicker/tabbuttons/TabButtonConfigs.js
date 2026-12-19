var TabButtonConfigs = class TabButtonConfigs {
  constructor(e) {
    this._variablePicker = e;
    this._tabButtons = [
      new TabButtonConfig(TabButtonConfigs.ALL_TAB_ID, "var_picker_all", "wiredfurni.variable_picker.tab.all", () =>
        this.allFilter(),
      ),
      new TabButtonConfig(
        TabButtonConfigs.RECENT_TAB_ID,
        "var_picker_recent",
        "wiredfurni.variable_picker.tab.recent",
        () => this.recentFilter(),
      ),
      new TabButtonConfig(
        TabButtonConfigs.USER_CREATED_TAB_ID,
        "var_picker_usermade",
        "wiredfurni.variable_picker.tab.user_created",
        () => this.userCreatedFilter(),
      ),
      new TabButtonConfig(
        TabButtonConfigs.DYNAMIC_TAB_ID,
        "var_picker_smart",
        "wiredfurni.variable_picker.tab.dynamic",
        () => this.dynamicFilter(),
      ),
      new TabButtonConfig(
        TabButtonConfigs.INTERNAL_TAB_ID,
        "var_picker_internal",
        "wiredfurni.variable_picker.tab.internal",
        () => this.internalFilter(),
      ),
      new TabButtonConfig(
        TabButtonConfigs.SEARCH_TAB_ID,
        "var_picker_search",
        "wiredfurni.variable_picker.tab.search",
        () => this.searchFilter(),
      ),
    ];
  }
  static {
    __name(this, "TabButtonConfigs");
  }
  static ALL_TAB_ID = 0;
  static RECENT_TAB_ID = 1;
  static USER_CREATED_TAB_ID = 2;
  static DYNAMIC_TAB_ID = 3;
  static INTERNAL_TAB_ID = 4;
  static SEARCH_TAB_ID = 5;
  _tabButtons;
  get tabButtons() {
    return this._tabButtons;
  }
  nodesFromVector(e, t = false) {
    let r = new VariableNode(null, null);
    for (let a of e) {
      let s = RoomEventsUtil.splitName(a);
      let o = r;
      for (let d = 0; d < s.length; d += 1) {
        let c = s[d];
        let f = d === s.length - 1;
        let l = o.getChildNodeByName(c);
        if (l == null) {
          l = new VariableNode(f ? a : null, c);
          o.addChildNode(l);
        } else {
          if (f && l.variable == null) {
            l.variable = a;
          }
        }
        o = l;
      }
    }
    if (t) for (let a of r.children) a.flatten(true);
    return r;
  }
  allFilter() {
    return this.nodesFromVector(this._variablePicker.filteredVariables);
  }
  recentFilter() {
    let e = [];
    let t = this._variablePicker.roomEvents.variablePickerHelper.getHistory(this._variablePicker.variableTarget);
    for (let r of t) {
      let a = this._variablePicker.filteredVariableById(r);
      if (a != null) {
        e.push(a);
      }
    }
    return this.nodesFromVector(e, true);
  }
  userCreatedFilter() {
    let e = [];
    for (let t of this._variablePicker.filteredVariables)
      if (
        t.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM ||
        t.variableType === WiredVariableType.VARIABLE_TYPE_REFERENCE
      ) {
        e.push(t);
      }
    return this.nodesFromVector(e);
  }
  dynamicFilter() {
    let e = [];
    for (let t of this._variablePicker.filteredVariables)
      if (t.variableType === WiredVariableType.DYNAMIC) {
        e.push(t);
      }
    return this.nodesFromVector(e);
  }
  internalFilter() {
    let e = [];
    for (let t of this._variablePicker.filteredVariables)
      if (t.variableType === WiredVariableType.INTERNAL) {
        e.push(t);
      }
    return this.nodesFromVector(e);
  }
  searchFilter() {
    let e = this._variablePicker.inputField.text;
    if (e.length === 0) return this.nodesFromVector([]);
    let t = e.split(" ");
    let r = [];
    for (let a of this._variablePicker.filteredVariables) {
      let s = true;
      for (let o of t)
        if (a.variableName.toLowerCase().indexOf(o.toLowerCase()) === -1) {
          s = false;
          break;
        }
      if (s) {
        r.push(a);
      }
    }
    return this.nodesFromVector(r, true);
  }
};
