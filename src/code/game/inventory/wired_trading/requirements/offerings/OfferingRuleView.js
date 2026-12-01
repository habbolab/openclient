var OfferingRuleView = class OfferingRuleView {
  constructor(e) {
    this._window = e;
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
  initialize(e, t, r, a) {
    this._tradeRequirementsModel = e;
    this._parentView = t;
    this._rule = r;
    this._i_ = a;
    if (this._window != null && t.window != null) {
      this._window.width = t.window.width;
    }
    this._nodes = [];
    for (let s = 0; s < (r.nodes?.length ?? 0); s++) {
      let o = r.nodes[s];
      if (o == null || this._nodeTemplate == null) continue;
      let d = OfferingRuleView.claimNodeView(this._nodeTemplate);
      d.initialize(e, this, o, s);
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
      let t = e.window?.parent;
      if (t != null && e.window != null) {
        t.removeChild(e.window);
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
  static claimNodeView(e) {
    let t = OfferingRuleView.NODE_VIEW_POOL.pop();
    return t ?? new OfferingNodeView(e.clone());
  }
  static releaseNodeView(e) {
    e.recycle();
    OfferingRuleView.NODE_VIEW_POOL.push(e);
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
    for (let t = 0; t < (this.rows?.numListItems ?? 0); t++) {
      let r = this.rows?.getListItemAt(t);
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
