var VariableFxStatusRemoveData = class {
  constructor(rawStatusKey) {
    this._rawStatusKey = rawStatusKey;
    let index = rawStatusKey.indexOf("|");
    let r = rawStatusKey.lastIndexOf("|");
    let a = rawStatusKey.lastIndexOf("|", r - 1);
    this.configId = Number(rawStatusKey.substr(0, index)) | 0;
    this.variableId = rawStatusKey.substring(index + 1, a);
    this.isUserEntity = rawStatusKey.substring(a + 1, r) === "u";
    this.entityId = Number(rawStatusKey.substr(r + 1)) | 0;
  }
  static {
    __name(this, "VariableFxStatusRemoveData");
  }
  configId;
  variableId;
  isUserEntity;
  entityId;
};
