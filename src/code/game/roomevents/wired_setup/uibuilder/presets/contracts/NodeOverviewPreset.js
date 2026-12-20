var NodeOverviewPreset = class extends TradeRuleEditorPreset {
  static {
    __name(this, "NodeOverviewPreset");
  }
  _onNodeSelected = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(title, ...extraArgs) {
    let onNodeSelected = extraArgs[0] ?? null;
    super.setupPreset(title, null, null);
    let addMoreButton = this.addMoreButton;
    addMoreButton.parent = null;
    addMoreButton.dispose();
    this.closeRegion.visible = false;
    this._onNodeSelected = onNodeSelected;
  }
  get isOneLineMode() {
    return false;
  }
  get showNodeCloseButton() {
    return false;
  }
  updateCloseButtonVisibility() {}
  editNode(tradeRuleNodeView) {
    this._onNodeSelected?.(tradeRuleNodeView.node);
  }
};
