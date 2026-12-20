var OfferingRuleView = class OfferingRuleView {
  constructor(window) {
    this._window = window;
    this._ruleRowTemplate = this.rows?.removeListItemAt(0);
    this._nodeTemplate = this._ruleRowTemplate?.removeListItemAt(0);
    this._rowsBaseX = this.rows?.x ?? 0;
  }
  static {
    __name(this, "OfferingRuleView");
  }
  static NODE_VIEW_POOL = [];
  static MAX_COLS = 2;
  _disposed = false;
  _tradeRequirementsModel = null;
  _parentView = null;
  _rule = null;
  _i_ = 0;
  _ruleRowTemplate = null;
  _nodeTemplate = null;
  _rowsBaseX = 0;
  _nodes = [];
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  initialize(tradeRequirementsModel, parentView, rule, a) {
    this._tradeRequirementsModel = tradeRequirementsModel;
    this._parentView = parentView;
    this._rule = rule;
    this._i_ = a;
    if (this._window != null && parentView.window != null) {
      this._window.width = parentView.window.width;
    }
    this._nodes = [];
    for (let i = 0; i < (rule.nodes?.length ?? 0); i++) {
      let o = rule.nodes[i];
      if (o == null || this._nodeTemplate == null) continue;
      let d = OfferingRuleView.claimNodeView(this._nodeTemplate);
      d.initialize(tradeRequirementsModel, this, o, i);
      this._nodes.push(d);
    }
    this.initializeUI();
  }
  recycle() {
    this._tradeRequirementsModel = null;
    this._parentView = null;
    this._rule = null;
    this._i_ = 0;
    for (let e of this._nodes) {
      let parent = e.window?.parent;
      if (parent != null && e.window != null) {
        parent.removeChild(e.window);
      }
      OfferingRuleView.releaseNodeView(e);
    }
    for (this._nodes = []; (this.rows?.numListItems ?? 0) > 0;) {
      let e = this.rows?.removeListItemAt(0);
      e?.removeListItems();
      e?.dispose();
    }
  }
  center(e) {
    if (this.rows != null) {
      this.rows.x = e / 2 - this.colsWidth / 2;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.rows?.removeListItems();
      for (let e of this._nodes) OfferingRuleView.releaseNodeView(e);
      this._nodes = [];
      this._ruleRowTemplate?.dispose();
      this._nodeTemplate?.dispose();
      this._ruleRowTemplate = null;
      this._nodeTemplate = null;
      this._window?.dispose();
      this._window = null;
      this._rule = null;
      this._parentView = null;
      this._tradeRequirementsModel = null;
      this._disposed = true;
    }
  }
  static claimNodeView(itemListWindow) {
    let t = OfferingRuleView.NODE_VIEW_POOL.pop();
    return t ?? new OfferingNodeView(itemListWindow.clone());
  }
  static releaseNodeView(offeringNodeView) {
    offeringNodeView.recycle();
    OfferingRuleView.NODE_VIEW_POOL.push(offeringNodeView);
  }
  initializeUI() {
    if (this.rows == null || this._window == null) return;
    this.rows.x = this._rowsBaseX;
    let e = null;
    for (let t of this._nodes) {
      if (e == null || e.numListItems >= OfferingRuleView.MAX_COLS) {
        e = this._ruleRowTemplate?.clone();
        if (e != null) {
          this.rows.addListItem(e);
        }
      }
      if (e != null && t.window != null) {
        e.addListItem(t.window);
      }
    }
    if (this.orText != null) {
      this.orText.visible = this._i_ > 0;
    }
    this._window.height = this.rows.height;
  }
  get colsWidth() {
    let e = 0;
    for (let i = 0; i < (this.rows?.numListItems ?? 0); i++) {
      let r = this.rows?.getListItemAt(i);
      if (r != null && r.width > e) {
        e = r.width;
      }
    }
    return e;
  }
  get orText() {
    return this._window?.findChildByName("or_text");
  }
  get rows() {
    return this._window?.findChildByName("rule_nodes_rows");
  }
};
