var RecolorableFurniturePalette = class RecolorableFurniturePalette {
  static {
    __name(this, "RecolorableFurniturePalette");
  }
  static getColors(e, t) {
    let r = "default";
    let property = e.getProperty("recolorable_bc.palette_to_furni");
    if (property != null && property.length > 0)
      for (let d of property.split(";")) {
        let c = d.split("=");
        if (c.length === 2)
          for (let f of String(c[1]).split(","))
            if (RecolorableFurniturePalette.trim(f) === t) {
              r = RecolorableFurniturePalette.trim(c[0]);
            }
      }
    let s = [];
    let property2 = e.getProperty("recolorable_bc.palette." + r);
    if (property2 == null) return s;
    for (let d of property2.split(",")) {
      d = RecolorableFurniturePalette.trim(d);
      if (/^[0-9a-fA-F]{6}$/.test(d)) {
        s.push(parseInt(d, 16) >>> 0);
      }
    }
    return s;
  }
  static trim(e) {
    return e.replace(/^\s+|\s+$/g, "");
  }
};
