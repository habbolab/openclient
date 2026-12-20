var TradeRuleListEditorPreset = class TradeRuleListEditorPreset extends WiredUIPreset {
  static {
    __name(this, "TradeRuleListEditorPreset");
  }
  static MAX_RULES = 3;
  _list;
  _ruleEditors;
  _addMoreButton;
  _onEditNode = null;
  _onAddNode = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(onEditNode, onAddNode) {
    this._onEditNode = onEditNode;
    this._onAddNode = onAddNode;
    this._list = this._presetManager.createLayout("vertical_list_view");
    this._list.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._addMoreButton = this._presetManager.createButton("${wiredcontracts.payment_add_more}", this.onAddMore);
    this._ruleEditors = [];
    this._list.addListItem(this._addMoreButton.window);
    this.refreshAddMoreVisibility();
  }
  set rules(rules) {
    this.removeAllRules();
    let ruleList = rules;
    if (ruleList.length === 0) {
      ruleList = [new TradeRequirementRule([])];
    }
    let ruleNumber = 1;
    for (let rule of ruleList) {
      let ruleEditorPreset = this._presetManager.createRuleEditorPreset(
        "-",
        this._onEditNode,
        this._onAddNode,
        ruleNumber === 1 ? null : this.onRuleRemoved,
      );
      ruleEditorPreset.rule = rule.deepCopy();
      this._ruleEditors.push(ruleEditorPreset);
      this._list.addListItemAt(ruleEditorPreset.window, this._list.numListItems - 1);
      ruleEditorPreset.resizeToWidth(this._list.width);
      ruleNumber += 1;
    }
    this.fixNames();
    this.refreshAddMoreVisibility();
  }
  finalizeRules() {
    let rules = [];
    for (let ruleEditor of this._ruleEditors) {
      let rule = ruleEditor.finalizeRule();
      if (rule.nodes.length > 0) {
        rules.push(rule);
      }
    }
    return rules;
  }
  onAddMore = __name(() => {
    let numListItems = this._list.numListItems;
    let tradeRequirementRule = new TradeRequirementRule([]);
    let ruleEditorPreset = this._presetManager.createRuleEditorPreset(
      "",
      this._onEditNode,
      this._onAddNode,
      numListItems === 1 ? null : this.onRuleRemoved,
    );
    ruleEditorPreset.rule = tradeRequirementRule;
    this._ruleEditors.push(ruleEditorPreset);
    this._list.addListItemAt(ruleEditorPreset.window, numListItems - 1);
    ruleEditorPreset.resizeToWidth(this._list.width);
    this.fixNames();
    this.refreshAddMoreVisibility();
  }, "onAddMore");
  refreshAddMoreVisibility() {
    this._addMoreButton.disabled = this._ruleEditors.length >= TradeRuleListEditorPreset.MAX_RULES;
  }
  onRuleRemoved = __name((ruleEditor) => {
    let index = this._ruleEditors.indexOf(ruleEditor);
    if (index !== -1) {
      this._list.removeListItemAt(index);
      this._ruleEditors.splice(index, 1);
      ruleEditor.dispose();
      this.fixNames();
      this.refreshAddMoreVisibility();
    }
  }, "onRuleRemoved");
  removeAllRules() {
    for (; this._list.numListItems > 1;) this._list.removeListItemAt(0);
    for (let ruleEditor of this._ruleEditors) ruleEditor.dispose();
    this._ruleEditors = [];
    this.refreshAddMoreVisibility();
  }
  fixNames() {
    let ruleNumber = 0;
    for (let ruleEditor of this._ruleEditors) {
      ruleNumber += 1;
      ruleEditor.updateTitle(
        this.localizations.getLocalizationWithParams("wiredcontracts.payment_rule", "", "i", String(ruleNumber)),
      );
    }
  }
  get window() {
    return this._list;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._list.width = width;
    for (let ruleEditor of this._ruleEditors) ruleEditor.resizeToWidth(width);
    this._addMoreButton.resizeToWidth(width);
  }
  get childPresets() {
    return [...this._ruleEditors, this._addMoreButton];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._ruleEditors = null;
      this._addMoreButton = null;
      this._onEditNode = null;
      this._onAddNode = null;
      this._list.dispose();
      this._list = null;
    }
  }
};
