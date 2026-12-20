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
  constructor(e, t, r) {
    super(e, t, r);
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
  set rules(e) {
    this.removeAllRules();
    let t = e;
    if (t.length === 0) {
      t = [new TradeRequirementRule([])];
    }
    let r = 1;
    for (let a of t) {
      let ruleEditorPreset = this._presetManager.createRuleEditorPreset(
        "-",
        this._onEditNode,
        this._onAddNode,
        r === 1 ? null : this.onRuleRemoved,
      );
      ruleEditorPreset.rule = a.deepCopy();
      this._ruleEditors.push(ruleEditorPreset);
      this._list.addListItemAt(ruleEditorPreset.window, this._list.numListItems - 1);
      ruleEditorPreset.resizeToWidth(this._list.width);
      r += 1;
    }
    this.fixNames();
    this.refreshAddMoreVisibility();
  }
  finalizeRules() {
    let e = [];
    for (let t of this._ruleEditors) {
      let r = t.finalizeRule();
      if (r.nodes.length > 0) {
        e.push(r);
      }
    }
    return e;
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
  onRuleRemoved = __name((e) => {
    let index = this._ruleEditors.indexOf(e);
    if (index !== -1) {
      this._list.removeListItemAt(index);
      this._ruleEditors.splice(index, 1);
      e.dispose();
      this.fixNames();
      this.refreshAddMoreVisibility();
    }
  }, "onRuleRemoved");
  removeAllRules() {
    for (; this._list.numListItems > 1;) this._list.removeListItemAt(0);
    for (let e of this._ruleEditors) e.dispose();
    this._ruleEditors = [];
    this.refreshAddMoreVisibility();
  }
  fixNames() {
    let e = 0;
    for (let t of this._ruleEditors) {
      e += 1;
      t.updateTitle(this.localizations.getLocalizationWithParams("wiredcontracts.payment_rule", "", "i", String(e)));
    }
  }
  get window() {
    return this._list;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._list.width = e;
    for (let t of this._ruleEditors) t.resizeToWidth(e);
    this._addMoreButton.resizeToWidth(e);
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
