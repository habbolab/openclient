var VariableFxStatusRemoveData = class {
  constructor(rawStatusKey) {
    this._rawStatusKey = rawStatusKey;
    let index = rawStatusKey.indexOf("|");
    let lastSeparatorIndex = rawStatusKey.lastIndexOf("|");
    let secondLastSeparatorIndex = rawStatusKey.lastIndexOf("|", lastSeparatorIndex - 1);
    this.configId = Number(rawStatusKey.substr(0, index)) | 0;
    this.variableId = rawStatusKey.substring(index + 1, secondLastSeparatorIndex);
    this.isUserEntity = rawStatusKey.substring(secondLastSeparatorIndex + 1, lastSeparatorIndex) === "u";
    this.entityId = Number(rawStatusKey.substr(lastSeparatorIndex + 1)) | 0;
  }
  static {
    __name(this, "VariableFxStatusRemoveData");
  }
  configId;
  variableId;
  isUserEntity;
  entityId;
};
