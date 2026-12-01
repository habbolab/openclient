var NodeOverviewPreset = class extends TradeRuleEditorPreset {
  static {
    __name(this, "NodeOverviewPreset");
  }
  _onNodeSelected = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, ...t) {
    let r = t[0] ?? null;
    super.setupPreset(e, null, null);
    let a = this.addMoreButton;
    a.parent = null;
    a.dispose();
    this.closeRegion.visible = false;
    this._onNodeSelected = r;
  }
  get isOneLineMode() {
    return false;
  }
  get showNodeCloseButton() {
    return false;
  }
  updateCloseButtonVisibility() {}
  editNode(e) {
    this._onNodeSelected?.(e.node);
  }
};
