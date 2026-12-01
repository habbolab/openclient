var NewVariablePickerHelper = class NewVariablePickerHelper {
  constructor(e) {
    this._roomEvents = e;
  }
  static {
    __name(this, "NewVariablePickerHelper");
  }
  static MAX_HISTORY = 20;
  _historyByRoom = new HabboMap();
  _windowTemplates = new HabboMap();
  _nodeViewPool = new HabboMap();
  addToHistory(e) {
    let t = e.variableTarget;
    let r = e.variableId;
    let a = this._roomEvents.roomId;
    if (a === 0) return;
    if (!this._historyByRoom.hasKey(a)) {
      this._historyByRoom.add(a, new HabboMap());
    }
    let s = this._historyByRoom.getValue(a);
    if (!s.hasKey(t)) {
      s.add(t, []);
    }
    let o = s.getValue(t);
    let d = o.indexOf(r);
    if (d >= 0) {
      o.splice(d, 1);
    }
    o.splice(0, 0, r);
    if (o.length > NewVariablePickerHelper.MAX_HISTORY) {
      o.pop();
    }
  }
  getHistory(e) {
    let t = this._roomEvents.roomId;
    if (t === 0 || !this._historyByRoom.hasKey(t)) return [];
    let r = this._historyByRoom.getValue(t);
    return r.hasKey(e) ? r.getValue(e) : [];
  }
  acquireNodeView(e) {
    if (this._nodeViewPool.hasKey(e)) {
      let r = this._nodeViewPool.getValue(e);
      if (r.length > 0) return r.pop();
    }
    if (!this._windowTemplates.hasKey(e)) {
      let r = this._roomEvents.wiredCtrl.presetManager.createLayout("search_tree_dropdown");
      this._windowTemplates.add(e, r.findChildByName("node_template"));
    }
    return this._windowTemplates.getValue(e).clone();
  }
  releaseNodeView(e, t) {
    if (!this._nodeViewPool.hasKey(e)) {
      this._nodeViewPool.add(e, []);
    }
    this._nodeViewPool.getValue(e).push(t);
  }
};
