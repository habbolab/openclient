var NewVariablePickerHelper = class NewVariablePickerHelper {
  constructor(roomEvents) {
    this._roomEvents = roomEvents;
  }
  static {
    __name(this, "NewVariablePickerHelper");
  }
  static MAX_HISTORY = 20;
  _historyByRoom = new HabboMap();
  _windowTemplates = new HabboMap();
  _nodeViewPool = new HabboMap();
  addToHistory(wiredVariable) {
    let variableTarget = wiredVariable.variableTarget;
    let variableId = wiredVariable.variableId;
    let roomId = this._roomEvents.roomId;
    if (roomId === 0) return;
    if (!this._historyByRoom.hasKey(roomId)) {
      this._historyByRoom.add(roomId, new HabboMap());
    }
    let value = this._historyByRoom.getValue(roomId);
    if (!value.hasKey(variableTarget)) {
      value.add(variableTarget, []);
    }
    let targetHistory = value.getValue(variableTarget);
    let index = targetHistory.indexOf(variableId);
    if (index >= 0) {
      targetHistory.splice(index, 1);
    }
    targetHistory.splice(0, 0, variableId);
    if (targetHistory.length > NewVariablePickerHelper.MAX_HISTORY) {
      targetHistory.pop();
    }
  }
  getHistory(variableTarget) {
    let roomId = this._roomEvents.roomId;
    if (roomId === 0 || !this._historyByRoom.hasKey(roomId)) return [];
    let value = this._historyByRoom.getValue(roomId);
    return value.hasKey(variableTarget) ? value.getValue(variableTarget) : [];
  }
  acquireNodeView(wiredStyle) {
    if (this._nodeViewPool.hasKey(wiredStyle)) {
      let value = this._nodeViewPool.getValue(wiredStyle);
      if (value.length > 0) return value.pop();
    }
    if (!this._windowTemplates.hasKey(wiredStyle)) {
      let layout = this._roomEvents.wiredCtrl.presetManager.createLayout("search_tree_dropdown");
      this._windowTemplates.add(wiredStyle, layout.findChildByName("node_template"));
    }
    return this._windowTemplates.getValue(wiredStyle).clone();
  }
  releaseNodeView(wiredStyle, regionWindow) {
    if (!this._nodeViewPool.hasKey(wiredStyle)) {
      this._nodeViewPool.add(wiredStyle, []);
    }
    this._nodeViewPool.getValue(wiredStyle).push(regionWindow);
  }
};
