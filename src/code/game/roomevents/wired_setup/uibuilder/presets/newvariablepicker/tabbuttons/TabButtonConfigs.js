var TabButtonConfigs = class TabButtonConfigs {
  constructor(variablePicker) {
    this._variablePicker = variablePicker;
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
  nodesFromVector(variables, useVariableNames = false) {
    let variableNode = new VariableNode(null, null);
    for (let variable of variables) {
      let nameParts = RoomEventsUtil.splitName(variable);
      let parentNode = variableNode;
      for (let i = 0; i < nameParts.length; i += 1) {
        let part = nameParts[i];
        let isLast = i === nameParts.length - 1;
        let childNode = parentNode.getChildNodeByName(part);
        if (childNode == null) {
          childNode = new VariableNode(isLast ? variable : null, part);
          parentNode.addChildNode(childNode);
        } else {
          if (isLast && childNode.variable == null) {
            childNode.variable = variable;
          }
        }
        parentNode = childNode;
      }
    }
    if (useVariableNames) for (let node of variableNode.children) node.flatten(true);
    return variableNode;
  }
  allFilter() {
    return this.nodesFromVector(this._variablePicker.filteredVariables);
  }
  recentFilter() {
    let variables = [];
    let history = this._variablePicker.roomEvents.variablePickerHelper.getHistory(this._variablePicker.variableTarget);
    for (let variableId of history) {
      let variable = this._variablePicker.filteredVariableById(variableId);
      if (variable != null) {
        variables.push(variable);
      }
    }
    return this.nodesFromVector(variables, true);
  }
  userCreatedFilter() {
    let variables = [];
    for (let variable of this._variablePicker.filteredVariables)
      if (
        variable.variableType === WiredVariableType.VARIABLE_TYPE_CUSTOM ||
        variable.variableType === WiredVariableType.VARIABLE_TYPE_REFERENCE
      ) {
        variables.push(variable);
      }
    return this.nodesFromVector(variables);
  }
  dynamicFilter() {
    let variables = [];
    for (let variable of this._variablePicker.filteredVariables)
      if (variable.variableType === WiredVariableType.DYNAMIC) {
        variables.push(variable);
      }
    return this.nodesFromVector(variables);
  }
  internalFilter() {
    let variables = [];
    for (let variable of this._variablePicker.filteredVariables)
      if (variable.variableType === WiredVariableType.INTERNAL) {
        variables.push(variable);
      }
    return this.nodesFromVector(variables);
  }
  searchFilter() {
    let text = this._variablePicker.inputField.text;
    if (text.length === 0) return this.nodesFromVector([]);
    let words = text.split(" ");
    let matches = [];
    for (let variable of this._variablePicker.filteredVariables) {
      let matchesAll = true;
      for (let word of words)
        if (variable.variableName.toLowerCase().indexOf(word.toLowerCase()) === -1) {
          matchesAll = false;
          break;
        }
      if (matchesAll) {
        matches.push(variable);
      }
    }
    return this.nodesFromVector(matches, true);
  }
};
