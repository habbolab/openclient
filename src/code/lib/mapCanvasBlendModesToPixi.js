function mapCanvasBlendModesToPixi() {
  let supportsNewBlendModes = canUseNewCanvasBlendModes();
  let blendModes = Object.create(null);
  blendModes.inherit = fallbackBlendMode;
  blendModes.none = fallbackBlendMode;
  blendModes.normal = "source-over";
  blendModes.add = "lighter";
  blendModes.multiply = supportsNewBlendModes ? "multiply" : fallbackBlendMode;
  blendModes.screen = supportsNewBlendModes ? "screen" : fallbackBlendMode;
  blendModes.overlay = supportsNewBlendModes ? "overlay" : fallbackBlendMode;
  blendModes.darken = supportsNewBlendModes ? "darken" : fallbackBlendMode;
  blendModes.lighten = supportsNewBlendModes ? "lighten" : fallbackBlendMode;
  blendModes["color-dodge"] = supportsNewBlendModes ? "color-dodge" : fallbackBlendMode;
  blendModes["color-burn"] = supportsNewBlendModes ? "color-burn" : fallbackBlendMode;
  blendModes["hard-light"] = supportsNewBlendModes ? "hard-light" : fallbackBlendMode;
  blendModes["soft-light"] = supportsNewBlendModes ? "soft-light" : fallbackBlendMode;
  blendModes.difference = supportsNewBlendModes ? "difference" : fallbackBlendMode;
  blendModes.exclusion = supportsNewBlendModes ? "exclusion" : fallbackBlendMode;
  blendModes.saturation = supportsNewBlendModes ? "saturation" : fallbackBlendMode;
  blendModes.color = supportsNewBlendModes ? "color" : fallbackBlendMode;
  blendModes.luminosity = supportsNewBlendModes ? "luminosity" : fallbackBlendMode;
  blendModes["linear-burn"] = supportsNewBlendModes ? "color-burn" : fallbackBlendMode;
  blendModes["linear-dodge"] = supportsNewBlendModes ? "color-dodge" : fallbackBlendMode;
  blendModes["linear-light"] = supportsNewBlendModes ? "hard-light" : fallbackBlendMode;
  blendModes["pin-light"] = supportsNewBlendModes ? "hard-light" : fallbackBlendMode;
  blendModes["vivid-light"] = supportsNewBlendModes ? "hard-light" : fallbackBlendMode;
  blendModes["hard-mix"] = fallbackBlendMode;
  blendModes.negation = supportsNewBlendModes ? "difference" : fallbackBlendMode;
  blendModes["normal-npm"] = blendModes.normal;
  blendModes["add-npm"] = blendModes.add;
  blendModes["screen-npm"] = blendModes.screen;
  blendModes.erase = "destination-out";
  blendModes.subtract = fallbackBlendMode;
  blendModes.divide = fallbackBlendMode;
  blendModes.min = fallbackBlendMode;
  blendModes.max = fallbackBlendMode;
  return blendModes;
}
var fallbackBlendMode;
var initMapCanvasBlendModesToPixi = __esm(() => {
  "use strict";

  initCanUseNewCanvasBlendModes();
  fallbackBlendMode = "source-over";
  __name(mapCanvasBlendModesToPixi, "mapCanvasBlendModesToPixi");
});
