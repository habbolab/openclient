var VariableNodeView = class VariableNodeView {
  constructor(e, t, r, a) {
    this._variableNode = e;
    this._picker = t;
    this._parent = r;
    this._i_ = a;
    let s = this._picker.roomEvents.wiredCtrl.wiredStyle;
    this._window = this._picker.roomEvents.variablePickerHelper.acquireNodeView(s);
    this._nodeSelectable = this._variableNode.canBeSelected(this._picker);
    this._nodeDisabled = this._variableNode.isDisabled(this._picker);
    this.icon.visible = this._variableNode.childrenCount > 0;
    this.nodeName.text = this._variableNode.name ?? "";
    this._window.interactiveCursorDisabled = !this._nodeSelectable;
    this.nodeName.blend = this._nodeDisabled ? 0.55 : 1;
    this.icon.blend = this._nodeDisabled ? 0.55 : 1;
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    let o = this._picker.roomEvents.localization;
    if (this._nodeDisabled) {
      this._window.toolTipCaption = o.getLocalization("wiredfurni.variable_picker.tooltip_disabled");
    } else {
      if (this._nodeSelectable) {
        this._window.toolTipCaption = "";
      } else {
        this._window.toolTipCaption = o.getLocalization("wiredfurni.variable_picker.tooltip_not_selectable");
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
  set hover(e) {
    if (this._hovered !== e) {
      this._hovered = e;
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
  onClick = __name((e) => {
    if (this._nodeSelectable) {
      this._picker.select(this._variableNode.variable);
    }
  }, "onClick");
  onOver = __name((e) => {
    this._parent.setHover(this);
  }, "onOver");
  initSublist() {
    this._childListView = new VariableNodeListView(this._picker, this.variableNode.children, this._window.width);
    let e = this._childListView.window;
    let t = this._picker.expandedView.window;
    t.addChild(e);
    let r = new FlashPoint();
    this.window.getGlobalPosition(r);
    let a = new FlashPoint();
    t.getGlobalPosition(a);
    e.x = r.x - a.x + this._window.width + this._parent.scrollbarWidth;
    e.y = r.y - a.y;
    let s = e.desktop;
    let o = new FlashRectangle();
    e.getGlobalRectangle(o);
    if (o.bottom > s.bottom) {
      e.offset(0, s.bottom - o.bottom);
      if (e.y < 0) {
        e.y = 0;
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
