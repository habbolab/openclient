var TradeRuleEditorPreset = class TradeRuleEditorPreset extends WiredUIPreset {
  static {
    __name(this, "TradeRuleEditorPreset");
  }
  static NODE_VIEW_POOL = new HabboMap();
  static NODE_VIEW_POOL_MAX_SIZE = 50;
  static MAX_NODES_IN_RULE = 5;
  _container;
  _nodeTemplate;
  _nodeViews;
  _onEditNode = null;
  _onAddNode = null;
  _onRemoveRule = null;
  _onChange = null;
  _hovered = false;
  _closeHovered = false;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(title, onEditNode, onAddNode, onRemoveRule = null, onChange = null) {
    this._container = this._presetWiredStyle.createTradeRequirementRule();
    this._nodeViews = [];
    this._onEditNode = onEditNode;
    this._onAddNode = onAddNode;
    this._onRemoveRule = onRemoveRule;
    this._onChange = onChange;
    this.updateTitle(title);
    let itemGrid = this.itemGrid;
    this._nodeTemplate = itemGrid.removeGridItemAt(0);
    this.addMoreButton.addEventListener(WindowMouseEvent.CLICK, this.onAddMoreClick);
    this._container.addEventListener(WindowMouseEvent.OVER, this.onHover);
    this._container.addEventListener(WindowMouseEvent.OUT, this.onHoverEnd);
    this.closeRegion.addEventListener(WindowMouseEvent.OVER, this.onCloseHover);
    this.closeRegion.addEventListener(WindowMouseEvent.OUT, this.onCloseHoverEnd);
    this.closeRegion.addEventListener(WindowMouseEvent.CLICK, this.onCloseClick);
    if (this.isOneLineMode) {
      itemGrid.setParamFlag(134217728, false);
    }
    this.updateCloseButtonVisibility();
  }
  get isOneLineMode() {
    return true;
  }
  get showNodeCloseButton() {
    return true;
  }
  set rule(tradeRequirementRule) {
    this.removaAllNodes();
    for (let node of tradeRequirementRule.nodes) this.addNode(node);
  }
  onAddMoreClick = __name((...args) => {
    this._onAddNode?.(this);
  }, "onAddMoreClick");
  editNode(tradeRuleNodeView) {
    if (this.itemGrid.getGridItemIndex(tradeRuleNodeView.window) !== -1) {
      this._onEditNode?.(this, tradeRuleNodeView.uniqueID, tradeRuleNodeView.node);
    }
  }
  updateTitle(title) {
    this.titleWindow.text = title;
  }
  fireOnChange() {
    this._onChange?.();
  }
  addNode(tradeRequirementNode) {
    if (this.disposed) return;
    let itemGrid = this.itemGrid;
    let nodeView = this.createNodeView(tradeRequirementNode.deepCopy(), this.showNodeCloseButton);
    itemGrid.addGridItemAt(nodeView.window, itemGrid.numGridItems - 1);
    this._nodeViews.push(nodeView);
    this.onNodeCountChange();
  }
  createNodeView(tradeRequirementNode, removable = true) {
    let presetWiredStyle = this._presetWiredStyle;
    if (!TradeRuleEditorPreset.NODE_VIEW_POOL.hasKey(presetWiredStyle.name)) {
      TradeRuleEditorPreset.NODE_VIEW_POOL.add(presetWiredStyle.name, []);
    }
    let value = TradeRuleEditorPreset.NODE_VIEW_POOL.getValue(presetWiredStyle.name);
    let nodeView = value.length > 0 ? value.pop() : new TradeRuleNodeView(this.nodeTemplate);
    nodeView.initialize(this, tradeRequirementNode, removable);
    return nodeView;
  }
  releaseNodeView(tradeRuleNodeView) {
    let presetWiredStyle = this._presetWiredStyle;
    if (!TradeRuleEditorPreset.NODE_VIEW_POOL.hasKey(presetWiredStyle.name)) {
      TradeRuleEditorPreset.NODE_VIEW_POOL.add(presetWiredStyle.name, []);
    }
    let value = TradeRuleEditorPreset.NODE_VIEW_POOL.getValue(presetWiredStyle.name);
    if (value.length >= TradeRuleEditorPreset.NODE_VIEW_POOL_MAX_SIZE) {
      tradeRuleNodeView.dispose();
    } else {
      tradeRuleNodeView.release();
      value.push(tradeRuleNodeView);
    }
  }
  updateNode(uniqueId, tradeRequirementNode) {
    if (this.disposed) return;
    let nodeViewByUniqueId = this.getNodeViewByUniqueId(uniqueId);
    if (nodeViewByUniqueId != null) {
      nodeViewByUniqueId.node = tradeRequirementNode;
      this.fireOnChange();
    }
  }
  finalizeRule() {
    let nodes = [];
    for (let nodeView of this._nodeViews) nodes.push(nodeView.node);
    return new TradeRequirementRule(nodes);
  }
  getNodeViewByUniqueId(uniqueId) {
    for (let nodeView of this._nodeViews) if (nodeView.uniqueID === uniqueId) return nodeView;
    return null;
  }
  removeNode(tradeRuleNodeView) {
    let index = this._nodeViews.indexOf(tradeRuleNodeView);
    if (index !== -1) {
      this._nodeViews.splice(index, 1);
      this.itemGrid.removeGridItem(tradeRuleNodeView.window);
      this.releaseNodeView(tradeRuleNodeView);
      this.onNodeCountChange();
    }
  }
  removaAllNodes() {
    if (!this.disposed) {
      if (this.addMoreButton != null) for (; this.itemGrid.numGridItems > 1;) this.itemGrid.removeGridItemAt(0);
      else this.itemGrid.removeGridItems();
      for (let nodeView of this._nodeViews) this.releaseNodeView(nodeView);
      this._nodeViews = [];
      this.onNodeCountChange();
    }
  }
  onNodeCountChange() {
    this.itemGrid.rebuildGridStructure();
    if (this.addMoreButton != null) {
      if (this.isOneLineMode) {
        this.addMoreButton.visible = this._nodeViews.length < TradeRuleEditorPreset.MAX_NODES_IN_RULE;
      } else {
        RoomEventsUtil.disableSection(
          this.addMoreButton,
          this._nodeViews.length >= TradeRuleEditorPreset.MAX_NODES_IN_RULE,
        );
      }
    }
    this.fireOnChange();
  }
  onCloseClick = __name((...args) => {
    this._onRemoveRule?.(this);
  }, "onCloseClick");
  onHoverEnd = __name((...args) => {
    this._hovered = false;
    this.updateCloseButtonVisibility();
  }, "onHoverEnd");
  onHover = __name((...args) => {
    this._hovered = true;
    this.updateCloseButtonVisibility();
  }, "onHover");
  onCloseHoverEnd = __name((...args) => {
    this._closeHovered = false;
    this.updateCloseButtonVisibility();
  }, "onCloseHoverEnd");
  onCloseHover = __name((...args) => {
    this._closeHovered = true;
    this.updateCloseButtonVisibility();
  }, "onCloseHover");
  updateCloseButtonVisibility() {
    this.closeRegion.visible = (this._hovered || this._closeHovered) && this._onRemoveRule != null;
  }
  get nodeTemplate() {
    return this._nodeTemplate;
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
  }
  dispose() {
    this.removaAllNodes();
    !this.disposed &&
      (super.dispose(),
      (this._nodeViews = null),
      (this._onEditNode = null),
      (this._onAddNode = null),
      (this._onRemoveRule = null),
      (this._onChange = null),
      this._nodeTemplate.dispose(),
      (this._nodeTemplate = null),
      this._container.dispose(),
      (this._container = null));
  }
  get itemGrid() {
    return this._container.findChildByName("grid");
  }
  get titleWindow() {
    return this._container.findChildByName("title");
  }
  get addMoreContainer() {
    return this._container.findChildByName("add_more_container");
  }
  get addMoreButton() {
    return this._container.findChildByName("add_more");
  }
  get closeRegion() {
    return this._container.findChildByName("close_rule_region");
  }
};
