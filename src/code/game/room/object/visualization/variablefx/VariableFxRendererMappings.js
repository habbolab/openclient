var VariableFxRendererMappings = class {
  static {
    __name(this, "VariableFxRendererMappings");
  }
  static ASSET_NAME = "variablefx_renderer_mapping";
  static parse(xml) {
    let mappings = [];
    if (xml == null) return mappings;
    for (let child of xml.children()) {
      if (!(child instanceof XML)) continue;
      let rendererId = parseInt(String(child.attribute("id"))) | 0;
      let name = String(child.attribute("name"));
      let rendererClass = String(child.attribute("rendererClass"));
      let renderer = VariableFxRendererType.resolveById(rendererId);
      if (renderer != null && name === renderer && rendererClass.length > 0) {
        mappings.push({ renderer, rendererId, rendererClass });
      }
    }
    return mappings;
  }
};
