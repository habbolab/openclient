var VariableNodeListView = class VariableNodeListView {
  constructor(picker, nodes, width, isTopLevel = false) {
    this._picker = picker;
    this._window = this._picker.expandedView.overviewTemplate.clone();
    let palette = this._picker.palette;
    if (!isTopLevel) {
      this._window.style = palette ? palette.style + 5 : 12;
    }
    if (palette) {
      this._window.color = palette.field;
      this.nodesList.findChildByTag("_SCROLLBAR").style = palette.style;
    }
    this._window.width = width;
    if (nodes != null && nodes.length > 0) {
      for (let i = 0; i < nodes.length; i += 1) {
        let node = nodes[i];
        let variableNodeView = new VariableNodeView(node, this._picker, this, i);
        this.nodesList.addListItem(variableNodeView.window);
        this._childNodes.push(variableNodeView);
      }
      let totalHeight = this._childNodes[0].window.height * nodes.length;
      this.nodesList.height = Math.min(totalHeight, VariableNodeListView.MAX_HEIGHT);
      let nodeWidth = width - this.scrollbarWidth;
      if (!isTopLevel) {
        nodeWidth -= 3;
      }
      for (let childNode of this._childNodes) {
        childNode.window.width = nodeWidth;
        if (!isTopLevel) {
          childNode.window.x = 1;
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
  setHover(currentHoveredNode) {
    if (currentHoveredNode !== this._currentHoveredNode) {
      if (this._currentHoveredNode != null) {
        this._currentHoveredNode.hover = false;
        this._currentHoveredNode = null;
      }
      if (currentHoveredNode != null) {
        this._currentHoveredNode = currentHoveredNode;
        currentHoveredNode.hover = true;
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      for (let childNode of this._childNodes) childNode.dispose();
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
