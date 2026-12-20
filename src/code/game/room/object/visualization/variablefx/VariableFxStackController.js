var VariableFxStackController = class {
  static {
    __name(this, "VariableFxStackController");
  }
  _lastStatusDataUpdateId = -1;
  _lastManagerUpdateId = -1;
  reconcile(
    variableFxStatusModelData,
    variableFxVisualizationManager,
    variableFxAssetProvider,
    variableFxRendererRegistry,
    stackedAdditionStack,
    o,
    d,
  ) {
    let c = variableFxStatusModelData == null ? -1 : variableFxStatusModelData.updateId;
    let f = variableFxVisualizationManager == null ? -1 : variableFxVisualizationManager.updateId;
    let l = false;
    if (stackedAdditionStack == null || (c === this._lastStatusDataUpdateId && f === this._lastManagerUpdateId))
      return false;
    let habboMap = new HabboMap();
    if (variableFxStatusModelData != null && variableFxVisualizationManager != null)
      for (let i = 0; i < variableFxStatusModelData.statusesByConfig.length; i++) {
        let u = Number(variableFxStatusModelData.statusesByConfig.getKey(i)) | 0;
        let config = variableFxVisualizationManager.getConfig(u);
        let withIndex = variableFxStatusModelData.statusesByConfig.getWithIndex(i);
        for (let j = 0; j < withIndex.length; j++) {
          let key = withIndex.getKey(j);
          let withIndex2 = withIndex.getWithIndex(j);
          let C = this.getVariableFxAddition(stackedAdditionStack, u, key);
          if (C == null) {
            C = new VariableFxStackAddition(
              u,
              key,
              variableFxVisualizationManager,
              variableFxAssetProvider,
              variableFxRendererRegistry,
            );
            l = true;
          }
          stackedAdditionStack.add(C, o, withIndex2.createdAt, u, key, config == null ? 0 : config.stackOrder);
          if (C.show(withIndex2, d)) {
            l = true;
          }
          this.markSeen(habboMap, u, key);
        }
      }
    for (let _ of this.getVariableFxAdditions(stackedAdditionStack))
      if (!this.hasSeen(habboMap, _.configId, _.variableId)) {
        if (_.hide(d)) {
          l = true;
        }
      }
    this.disposeSeenMap(habboMap);
    this._lastStatusDataUpdateId = c;
    this._lastManagerUpdateId = f;
    return l;
  }
  getVariableFxAddition(stackedAdditionStack, t, r) {
    for (let a of this.getVariableFxAdditions(stackedAdditionStack))
      if (a.configId === t && a.variableId === r) return a;
    return null;
  }
  getVariableFxAdditions(stackedAdditionStack) {
    let t = [];
    for (let r of stackedAdditionStack.getAdditions())
      if (r instanceof VariableFxStackAddition) {
        t.push(r);
      }
    return t;
  }
  markSeen(map, t, r) {
    let a = map.getValue(t);
    if (a == null) {
      a = new HabboMap();
      map.add(t, a);
    }
    if (!a.hasKey(r)) {
      a.add(r, true);
    }
  }
  hasSeen(map, t, r) {
    let value = map.getValue(t);
    return value != null && value.hasKey(r);
  }
  disposeSeenMap(map) {
    for (let t of map.getValues()) t.dispose();
    map.dispose();
  }
};
