var RecolorableFurniturePalette = class RecolorableFurniturePalette {
  static {
    __name(this, "RecolorableFurniturePalette");
  }
  static getColors(e, t) {
    let r = "default";
    let a = e.getProperty("recolorable_bc.palette_to_furni");
    if (a != null && a.length > 0)
      for (let d of a.split(";")) {
        let c = d.split("=");
        if (c.length === 2)
          for (let f of String(c[1]).split(","))
            if (RecolorableFurniturePalette.trim(f) === t) {
              r = RecolorableFurniturePalette.trim(c[0]);
            }
      }
    let s = [];
    let o = e.getProperty("recolorable_bc.palette." + r);
    if (o == null) return s;
    for (let d of o.split(",")) {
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
