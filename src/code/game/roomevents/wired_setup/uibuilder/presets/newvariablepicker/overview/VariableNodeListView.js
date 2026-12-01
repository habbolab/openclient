var VariableNodeListView = class VariableNodeListView {
  constructor(e, t, r, a = false) {
    this._picker = e;
    this._window = this._picker.expandedView.overviewTemplate.clone();
    if (!a) {
      this._window.style = 12;
    }
    this._window.width = r;
    if (t != null && t.length > 0) {
      for (let d = 0; d < t.length; d += 1) {
        let c = t[d];
        let f = new VariableNodeView(c, this._picker, this, d);
        this.nodesList.addListItem(f.window);
        this._childNodes.push(f);
      }
      let s = this._childNodes[0].window.height * t.length;
      this.nodesList.height = Math.min(s, VariableNodeListView.MAX_HEIGHT);
      let o = r - this.scrollbarWidth;
      if (!a) {
        o -= 3;
      }
      for (let d of this._childNodes) {
        d.window.width = o;
        if (!a) {
          d.window.x = 1;
        }
      }
    } else this.nodesList.height = 10;
  }
  static {
    __name(this, "VariableNodeListView");
  }
  static MAX_HEIGHT = 300;
  static SCROLLBAR_WIDTH = 9;
  _window;
  _childNodes = [];
  _currentHoveredNode = null;
  _disposed = false;
  get scrollbarWidth() {
    return this.nodesList.isScrollBarVisible ? VariableNodeListView.SCROLLBAR_WIDTH : 0;
  }
  get childNodes() {
    return this._childNodes;
  }
  get window() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  setHover(e) {
    if (e !== this._currentHoveredNode) {
      if (this._currentHoveredNode != null) {
        this._currentHoveredNode.hover = false;
        this._currentHoveredNode = null;
      }
      if (e != null) {
        this._currentHoveredNode = e;
        e.hover = true;
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._childNodes) e.dispose();
      this.nodesList.removeListItems();
      this._childNodes = null;
      this._picker = null;
      this._window.dispose();
      this._window = null;
      this._currentHoveredNode = null;
      this._disposed = true;
    }
  }
  get nodesList() {
    return this._window.findChildByName("nodes_list");
  }
};
