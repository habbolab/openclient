var RecolorableFurniturePalette = class RecolorableFurniturePalette {
  static {
    __name(this, "RecolorableFurniturePalette");
  }
  static getColors(e, t) {
    let paletteName = "default";
    let property = e.getProperty("recolorable_bc.palette_to_furni");
    if (property != null && property.length > 0)
      for (let d of property.split(";")) {
        let pair = d.split("=");
        if (pair.length === 2)
          for (let f of String(pair[1]).split(","))
            if (RecolorableFurniturePalette.trim(f) === t) {
              paletteName = RecolorableFurniturePalette.trim(pair[0]);
            }
      }
    let colors = [];
    let property2 = e.getProperty("recolorable_bc.palette." + paletteName);
    if (property2 == null) return colors;
    for (let d of property2.split(",")) {
      d = RecolorableFurniturePalette.trim(d);
      if (/^[0-9a-fA-F]{6}$/.test(d)) {
        colors.push(parseInt(d, 16) >>> 0);
      }
    }
    return colors;
  }
  static trim(e) {
    return e.replace(/^\s+|\s+$/g, "");
  }
};
