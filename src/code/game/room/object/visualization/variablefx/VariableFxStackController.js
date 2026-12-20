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
    currentTime,
  ) {
    let statusUpdateId = variableFxStatusModelData == null ? -1 : variableFxStatusModelData.updateId;
    let managerUpdateId = variableFxVisualizationManager == null ? -1 : variableFxVisualizationManager.updateId;
    let changed = false;
    if (
      stackedAdditionStack == null ||
      (statusUpdateId === this._lastStatusDataUpdateId && managerUpdateId === this._lastManagerUpdateId)
    )
      return false;
    let habboMap = new HabboMap();
    if (variableFxStatusModelData != null && variableFxVisualizationManager != null)
      for (let i = 0; i < variableFxStatusModelData.statusesByConfig.length; i++) {
        let configId = Number(variableFxStatusModelData.statusesByConfig.getKey(i)) | 0;
        let config = variableFxVisualizationManager.getConfig(configId);
        let withIndex = variableFxStatusModelData.statusesByConfig.getWithIndex(i);
        for (let j = 0; j < withIndex.length; j++) {
          let key = withIndex.getKey(j);
          let withIndex2 = withIndex.getWithIndex(j);
          let addition = this.getVariableFxAddition(stackedAdditionStack, configId, key);
          if (addition == null) {
            addition = new VariableFxStackAddition(
              configId,
              key,
              variableFxVisualizationManager,
              variableFxAssetProvider,
              variableFxRendererRegistry,
            );
            changed = true;
          }
          stackedAdditionStack.add(
            addition,
            o,
            withIndex2.createdAt,
            configId,
            key,
            config == null ? 0 : config.stackOrder,
          );
          if (addition.show(withIndex2, currentTime)) {
            changed = true;
          }
          this.markSeen(habboMap, configId, key);
        }
      }
    for (let addition of this.getVariableFxAdditions(stackedAdditionStack))
      if (!this.hasSeen(habboMap, addition.configId, addition.variableId)) {
        if (addition.hide(currentTime)) {
          changed = true;
        }
      }
    this.disposeSeenMap(habboMap);
    this._lastStatusDataUpdateId = statusUpdateId;
    this._lastManagerUpdateId = managerUpdateId;
    return changed;
  }
  getVariableFxAddition(stackedAdditionStack, configId, variableId) {
    for (let addition of this.getVariableFxAdditions(stackedAdditionStack))
      if (addition.configId === configId && addition.variableId === variableId) return addition;
    return null;
  }
  getVariableFxAdditions(stackedAdditionStack) {
    let additions = [];
    for (let addition of stackedAdditionStack.getAdditions())
      if (addition instanceof VariableFxStackAddition) {
        additions.push(addition);
      }
    return additions;
  }
  markSeen(map, configId, variableId) {
    let variableIds = map.getValue(configId);
    if (variableIds == null) {
      variableIds = new HabboMap();
      map.add(configId, variableIds);
    }
    if (!variableIds.hasKey(variableId)) {
      variableIds.add(variableId, true);
    }
  }
  hasSeen(map, configId, variableId) {
    let value = map.getValue(configId);
    return value != null && value.hasKey(variableId);
  }
  disposeSeenMap(map) {
    for (let variableIds of map.getValues()) variableIds.dispose();
    map.dispose();
  }
};
