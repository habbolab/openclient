var TradeRuleNodeView = class TradeRuleNodeView {
  static {
    __name(this, "TradeRuleNodeView");
  }
  static UNIQUE_ID_COUNTER = 0;
  _ruleEditor = null;
  _node = null;
  _window;
  _hovered = false;
  _closeHovered = false;
  _removable = true;
  _uniqueID = TradeRuleNodeView.UNIQUE_ID_COUNTER++;
  _disposed = false;
  constructor(regionWindow) {
    this._window = regionWindow.clone();
    this._window.addEventListener(WindowMouseEvent.OVER, this.onHover);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onHoverEnd);
    this.closeRegion.addEventListener(WindowMouseEvent.OVER, this.onCloseHover);
    this.closeRegion.addEventListener(WindowMouseEvent.OUT, this.onCloseHoverEnd);
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this.closeRegion.addEventListener(WindowMouseEvent.CLICK, this.onCloseClick);
  }
  initialize(ruleEditor, node, removable = true) {
    this._ruleEditor = ruleEditor;
    this._node = node;
    this._removable = removable;
    this._hovered = false;
    this._closeHovered = false;
    RoomEventsUtil.disableSection(this._window, false);
    this.updateUI();
  }
  release() {
    this._ruleEditor = null;
    this._node = null;
    this._removable = true;
  }
  onCloseClick = __name((...args) => {
    if (this._node != null) {
      this._ruleEditor.removeNode(this);
    }
  }, "onCloseClick");
  onClick = __name((...args) => {
    if (this._node != null) {
      this._ruleEditor.editNode(this);
    }
  }, "onClick");
  updateUI() {
    this.closeRegion.visible = this._removable && (this._hovered || this._closeHovered);
    this.quantityAmount.text = String(this._node.amount);
    this.quantityBorder.visible = this._node.amount !== 1 || this._node.type === TradeRequirementNode.TYPE_COIN;
    let widget = this.iconWidget.widget;
    if (this._node.type === TradeRequirementNode.TYPE_FURNI) {
      this.iconWidget.visible = true;
      let productInfo = null;
      if (this._node.itemType != null) {
        productInfo = new ChestItemTypeRenderableWrapper(this._node.itemType);
      }
      widget.productInfo = productInfo;
      this.coinsIcon.visible = false;
    } else {
      this.iconWidget.visible = false;
      widget.productInfo = null;
      this.coinsIcon.visible = true;
    }
  }
  onHoverEnd = __name((...args) => {
    if (this._node != null) {
      this._hovered = false;
      this.updateUI();
    }
  }, "onHoverEnd");
  onHover = __name((...args) => {
    if (this._node != null) {
      this._hovered = true;
      this.updateUI();
    }
  }, "onHover");
  onCloseHoverEnd = __name((...args) => {
    if (this._node != null) {
      this._closeHovered = false;
      this.updateUI();
    }
  }, "onCloseHoverEnd");
  onCloseHover = __name((...args) => {
    if (this._node != null) {
      this._closeHovered = true;
      this.updateUI();
    }
  }, "onCloseHover");
  get window() {
    return this._window;
  }
  get node() {
    return this._node;
  }
  set node(node) {
    this._node = node;
    this.updateUI();
  }
  get uniqueID() {
    return this._uniqueID;
  }
  dispose() {
    if (!this._disposed) {
      this._ruleEditor = null;
      this._node = null;
      this._window?.dispose();
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get iconWidget() {
    return this._window.findChildByName("element_icon_widget");
  }
  get coinsIcon() {
    return this._window.findChildByName("coins_icon");
  }
  get quantityBorder() {
    return this._window.findChildByName("quantity_border");
  }
  get quantityAmount() {
    return this._window.findChildByName("quantity_amount");
  }
  get closeRegion() {
    return this._window.findChildByName("close_region");
  }
};
