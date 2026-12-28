var VariableNodeView = class VariableNodeView {
  constructor(variableNode, picker, parent, index) {
    this._variableNode = variableNode;
    this._picker = picker;
    this._parent = parent;
    this._i_ = index;
    let wiredStyle = this._picker.roomEvents.wiredCtrl.wiredStyle;
    this._window = this._picker.roomEvents.variablePickerHelper.acquireNodeView(wiredStyle);
    this._nodeSelectable = this._variableNode.canBeSelected(this._picker);
    this._nodeDisabled = this._variableNode.isDisabled(this._picker);
    this.nodeName.textColor = this._picker.palette?.nodeText ?? 5592405;
    this.icon.color = this._picker.palette?.arrow ?? 7829367;
    this.icon.visible = this._variableNode.childrenCount > 0;
    this.nodeName.text = this._variableNode.name ?? "";
    this._window.interactiveCursorDisabled = !this._nodeSelectable;
    this.nodeName.blend = this._nodeDisabled ? 0.55 : 1;
    this.icon.blend = this._nodeDisabled ? 0.55 : 1;
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    let localization = this._picker.roomEvents.localization;
    if (this._nodeDisabled) {
      this._window.toolTipCaption = localization.getLocalization("wiredfurni.variable_picker.tooltip_disabled");
    } else {
      if (this._nodeSelectable) {
        this._window.toolTipCaption = "";
      } else {
        this._window.toolTipCaption = localization.getLocalization("wiredfurni.variable_picker.tooltip_not_selectable");
      }
    }
    this.updateColoring();
  }
  static {
    __name(this, "VariableNodeView");
  }
  static HOVER_BG = 4292927712;
  static MODE1_BG = 4293914607;
  static MODE2_BG = 4294638330;
  _window;
  _hovered = false;
  _nodeSelectable = false;
  _nodeDisabled = false;
  _childListView = null;
  _disposed = false;
  get variableNode() {
    return this._variableNode;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  set hover(hovered) {
    if (this._hovered !== hovered) {
      this._hovered = hovered;
      this.updateColoring();
      if (this.variableNode.childrenCount > 0) {
        if (this._hovered) {
          this.initSublist();
        } else {
          this.removeSublist();
        }
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this.removeSublist();
      this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onOver);
      this._picker.roomEvents.variablePickerHelper.releaseNodeView(
        this._picker.roomEvents.wiredCtrl.wiredStyle,
        this._window,
      );
      this._picker = null;
      this._window = null;
      this._variableNode = null;
      this._i_ = 0;
      this._hovered = false;
      this._parent = null;
      this._disposed = true;
    }
  }
  updateColoring() {
    let palette = this._picker.palette;
    if (palette) {
      this.nodeName.textColor = this._hovered ? palette.ink : palette.nodeText;
      this._window.color = this._hovered ? palette.choice : this._i_ % 2 === 0 ? palette.stripe : palette.alternate;
    } else {
      if (this._hovered) {
        this._window.color = VariableNodeView.HOVER_BG;
      } else {
        if (this._i_ % 2 === 0) {
          this._window.color = VariableNodeView.MODE1_BG;
        } else {
          this._window.color = VariableNodeView.MODE2_BG;
        }
      }
    }
  }
  onClick = __name((event) => {
    if (this._nodeSelectable) {
      this._picker.select(this._variableNode.variable);
    }
  }, "onClick");
  onOver = __name((event) => {
    this._parent.setHover(this);
  }, "onOver");
  initSublist() {
    this._childListView = new VariableNodeListView(this._picker, this.variableNode.children, this._window.width);
    let window = this._childListView.window;
    let expandedWindow = this._picker.expandedView.window;
    expandedWindow.addChild(window);
    let flashPoint = new FlashPoint();
    this.window.getGlobalPosition(flashPoint);
    let expandedPoint = new FlashPoint();
    expandedWindow.getGlobalPosition(expandedPoint);
    window.x = flashPoint.x - expandedPoint.x + this._window.width + this._parent.scrollbarWidth;
    window.y = flashPoint.y - expandedPoint.y;
    let desktop = window.desktop;
    let flashRectangle = new FlashRectangle();
    window.getGlobalRectangle(flashRectangle);
    if (flashRectangle.bottom > desktop.bottom) {
      window.offset(0, desktop.bottom - flashRectangle.bottom);
      if (window.y < 0) {
        window.y = 0;
      }
    }
  }
  removeSublist() {
    if (this._childListView != null) {
      this._window.parent.removeChild(this._childListView.window);
      this._childListView.dispose();
      this._childListView = null;
    }
  }
  get icon() {
    return this._window.findChildByName("right_triangle_icon");
  }
  get nodeName() {
    return this._window.findChildByName("node_name");
  }
};
