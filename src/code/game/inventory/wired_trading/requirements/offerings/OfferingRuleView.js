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
  initialize(tradeRequirementsModel, parentView, rule, index) {
    this._tradeRequirementsModel = tradeRequirementsModel;
    this._parentView = parentView;
    this._rule = rule;
    this._i_ = index;
    if (this._window != null && parentView.window != null) {
      this._window.width = parentView.window.width;
    }
    this._nodes = [];
    for (let i = 0; i < (rule.nodes?.length ?? 0); i++) {
      let node = rule.nodes[i];
      if (node == null || this._nodeTemplate == null) continue;
      let nodeView = OfferingRuleView.claimNodeView(this._nodeTemplate);
      nodeView.initialize(tradeRequirementsModel, this, node, i);
      this._nodes.push(nodeView);
    }
    this.initializeUI();
  }
  recycle() {
    this._tradeRequirementsModel = null;
    this._parentView = null;
    this._rule = null;
    this._i_ = 0;
    for (let nodeView of this._nodes) {
      let parent = nodeView.window?.parent;
      if (parent != null && nodeView.window != null) {
        parent.removeChild(nodeView.window);
      }
      OfferingRuleView.releaseNodeView(nodeView);
    }
    for (this._nodes = []; (this.rows?.numListItems ?? 0) > 0;) {
      let row = this.rows?.removeListItemAt(0);
      row?.removeListItems();
      row?.dispose();
    }
  }
  center(width) {
    if (this.rows != null) {
      this.rows.x = width / 2 - this.colsWidth / 2;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.rows?.removeListItems();
      for (let nodeView of this._nodes) OfferingRuleView.releaseNodeView(nodeView);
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
    let pooledView = OfferingRuleView.NODE_VIEW_POOL.pop();
    return pooledView ?? new OfferingNodeView(itemListWindow.clone());
  }
  static releaseNodeView(offeringNodeView) {
    offeringNodeView.recycle();
    OfferingRuleView.NODE_VIEW_POOL.push(offeringNodeView);
  }
  initializeUI() {
    if (this.rows == null || this._window == null) return;
    this.rows.x = this._rowsBaseX;
    let row = null;
    for (let nodeView of this._nodes) {
      if (row == null || row.numListItems >= OfferingRuleView.MAX_COLS) {
        row = this._ruleRowTemplate?.clone();
        if (row != null) {
          this.rows.addListItem(row);
        }
      }
      if (row != null && nodeView.window != null) {
        row.addListItem(nodeView.window);
      }
    }
    if (this.orText != null) {
      this.orText.visible = this._i_ > 0;
    }
    this._window.height = this.rows.height;
  }
  get colsWidth() {
    let maxWidth = 0;
    for (let i = 0; i < (this.rows?.numListItems ?? 0); i++) {
      let row = this.rows?.getListItemAt(i);
      if (row != null && row.width > maxWidth) {
        maxWidth = row.width;
      }
    }
    return maxWidth;
  }
  get orText() {
    return this._window?.findChildByName("or_text");
  }
  get rows() {
    return this._window?.findChildByName("rule_nodes_rows");
  }
};
