var tau = Math.PI * 2;
var colorCream = "#fff8e6";
var colorPaleYellow = "#fff3ae";
var colorAmber = "#ffb759";
var goldPalette = ["#fff9c4", "#ffe56a", "#ffc02b", "#ff851c"];
var icePalette = ["#d9fff8", "#8bf5ff", "#37cfff", "#869aff"];
var confettiColors = [colorPaleYellow, "#fe6c96", "#84f9fb", colorAmber];
function clamp(value) {
  return Math.max(0, Math.min(1, value));
}
__name(clamp, "clamp");
function smoothstep(value, edge0 = 0, edge1 = 1) {
  let progress = clamp((value - edge0) / (edge1 - edge0));
  return progress * progress * (3 - 2 * progress);
}
__name(smoothstep, "smoothstep");
