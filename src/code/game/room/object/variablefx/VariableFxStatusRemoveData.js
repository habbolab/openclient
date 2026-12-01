var VariableFxStatusRemoveData = class {
  constructor(e) {
    this._rawStatusKey = e;
    let t = e.indexOf("|");
    let r = e.lastIndexOf("|");
    let a = e.lastIndexOf("|", r - 1);
    this.configId = Number(e.substr(0, t)) | 0;
    this.variableId = e.substring(t + 1, a);
    this.isUserEntity = e.substring(a + 1, r) === "u";
    this.entityId = Number(e.substr(r + 1)) | 0;
  }
  static {
    __name(this, "VariableFxStatusRemoveData");
  }
  configId;
  variableId;
  isUserEntity;
  entityId;
};
