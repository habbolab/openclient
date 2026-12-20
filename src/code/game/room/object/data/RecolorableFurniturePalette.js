var RecolorableFurniturePalette = class RecolorableFurniturePalette {
  static {
    __name(this, "RecolorableFurniturePalette");
  }
  static getColors(config, className) {
    let paletteName = "default";
    let property = config.getProperty("recolorable_bc.palette_to_furni");
    if (property != null && property.length > 0)
      for (let mapping of property.split(";")) {
        let pair = mapping.split("=");
        if (pair.length === 2)
          for (let furniName of String(pair[1]).split(","))
            if (RecolorableFurniturePalette.trim(furniName) === className) {
              paletteName = RecolorableFurniturePalette.trim(pair[0]);
            }
      }
    let colors = [];
    let paletteProperty = config.getProperty("recolorable_bc.palette." + paletteName);
    if (paletteProperty == null) return colors;
    for (let colorHex of paletteProperty.split(",")) {
      colorHex = RecolorableFurniturePalette.trim(colorHex);
      if (/^[0-9a-fA-F]{6}$/.test(colorHex)) {
        colors.push(parseInt(colorHex, 16) >>> 0);
      }
    }
    return colors;
  }
  static trim(text) {
    return text.replace(/^\s+|\s+$/g, "");
  }
};
