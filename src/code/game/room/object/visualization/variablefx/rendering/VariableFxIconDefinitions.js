var VariableFxIconDefinitions = class {
  static {
    __name(this, "VariableFxIconDefinitions");
  }
  static METADATA_ASSET_NAME = "variablefx_icon_metadata";
  static ICON_ASSET_PREFIX = "variablefx_icon_";
  static resolve(variableFxAssetProvider, t) {
    let r = this.trim(t);
    let s = this.resolveMetadata(variableFxAssetProvider)[r];
    return new VariableFxIconDefinition(
      r,
      this.ICON_ASSET_PREFIX + r.replace(/\./g, "_"),
      s == null ? 0 : s.offsetX | 0,
      s == null ? 0 : s.offsetY | 0,
    );
  }
  static resolveMetadata(variableFxAssetProvider) {
    let t = variableFxAssetProvider == null ? null : variableFxAssetProvider.getXml(this.METADATA_ASSET_NAME);
    let r = {};
    if (t == null) return r;
    for (let a of t.children()) {
      if (!(a instanceof XML)) continue;
      let s = this.trim(String(a.attribute("name")));
      if (s.length > 0) {
        r[s] = { offsetX: parseInt(String(a.attribute("x"))), offsetY: parseInt(String(a.attribute("y"))) };
      }
    }
    return r;
  }
  static trim(e) {
    return e == null ? "" : e.replace(/^\s+|\s+$/g, "");
  }
};
