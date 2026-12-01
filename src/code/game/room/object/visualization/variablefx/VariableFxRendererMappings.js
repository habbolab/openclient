var VariableFxRendererMappings = class {
  static {
    __name(this, "VariableFxRendererMappings");
  }
  static ASSET_NAME = "variablefx_renderer_mapping";
  static parse(e) {
    let t = [];
    if (e == null) return t;
    for (let r of e.children()) {
      if (!(r instanceof XML)) continue;
      let a = parseInt(String(r.attribute("id"))) | 0;
      let s = String(r.attribute("name"));
      let o = String(r.attribute("rendererClass"));
      let d = VariableFxRendererType.resolveById(a);
      if (d != null && s === d && o.length > 0) {
        t.push({ renderer: d, rendererId: a, rendererClass: o });
      }
    }
    return t;
  }
};
