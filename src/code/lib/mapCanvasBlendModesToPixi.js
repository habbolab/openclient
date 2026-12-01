function mapCanvasBlendModesToPixi() {
  let i = canUseNewCanvasBlendModes();
  let e = Object.create(null);
  e.inherit = fallbackBlendMode;
  e.none = fallbackBlendMode;
  e.normal = "source-over";
  e.add = "lighter";
  e.multiply = i ? "multiply" : fallbackBlendMode;
  e.screen = i ? "screen" : fallbackBlendMode;
  e.overlay = i ? "overlay" : fallbackBlendMode;
  e.darken = i ? "darken" : fallbackBlendMode;
  e.lighten = i ? "lighten" : fallbackBlendMode;
  e["color-dodge"] = i ? "color-dodge" : fallbackBlendMode;
  e["color-burn"] = i ? "color-burn" : fallbackBlendMode;
  e["hard-light"] = i ? "hard-light" : fallbackBlendMode;
  e["soft-light"] = i ? "soft-light" : fallbackBlendMode;
  e.difference = i ? "difference" : fallbackBlendMode;
  e.exclusion = i ? "exclusion" : fallbackBlendMode;
  e.saturation = i ? "saturation" : fallbackBlendMode;
  e.color = i ? "color" : fallbackBlendMode;
  e.luminosity = i ? "luminosity" : fallbackBlendMode;
  e["linear-burn"] = i ? "color-burn" : fallbackBlendMode;
  e["linear-dodge"] = i ? "color-dodge" : fallbackBlendMode;
  e["linear-light"] = i ? "hard-light" : fallbackBlendMode;
  e["pin-light"] = i ? "hard-light" : fallbackBlendMode;
  e["vivid-light"] = i ? "hard-light" : fallbackBlendMode;
  e["hard-mix"] = fallbackBlendMode;
  e.negation = i ? "difference" : fallbackBlendMode;
  e["normal-npm"] = e.normal;
  e["add-npm"] = e.add;
  e["screen-npm"] = e.screen;
  e.erase = "destination-out";
  e.subtract = fallbackBlendMode;
  e.divide = fallbackBlendMode;
  e.min = fallbackBlendMode;
  e.max = fallbackBlendMode;
  return e;
}
var fallbackBlendMode;
var initMapCanvasBlendModesToPixi = __esm(() => {
  "use strict";

  initCanUseNewCanvasBlendModes();
  fallbackBlendMode = "source-over";
  __name(mapCanvasBlendModesToPixi, "mapCanvasBlendModesToPixi");
});
