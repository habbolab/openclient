var colorMint = "#51ffc0";
var colorRose = "#ff4975";
var sunsetPalette = [colorPaleYellow, "#ffb64a", "#ff7841", colorRose];
var motifPalettes = {
  island: sunsetPalette,
  roo: [colorCream, "#baff71", colorMint, "#14d997"],
  peak: icePalette,
  flower: ["#fff4ea", "#ffabb1", "#ff78ae", colorRose],
  aurora: [colorCream, colorMint, icePalette[2], icePalette[3]],
  sugarloaf: [colorCream, "#fff36f", "#99fc43", "#23e694"],
  bigBen: goldPalette,
  cathedral: [colorCream, icePalette[1], icePalette[2], icePalette[3]],
  bosphorus: [colorCream, "#ffc881", "#ff7044", colorRose],
  gate: goldPalette,
  sol: [colorCream, "#ffdc6b", "#ff8840", "#ff4569"],
  colosseum: [colorCream, "#ffe296", "#ffab53", "#ff7044"],
  canal: [colorCream, icePalette[1], colorMint, "#0fdec1"],
  clock: goldPalette,
  ball: icePalette,
  tower: goldPalette,
  sail: icePalette,
  bridge: sunsetPalette,
  spire: goldPalette,
};
function title(titleText, titleY, pixelScale, rowColors) {
  let points = [];
  forEachGlyphPixel(titleText, (glyphX, glyphY) => {
    for (let subX = 0; subX < 2; subX++)
      for (let j = 0; j < 2; j++)
        points.push({
          x: (glyphX * 2 + subX - (titleText.length * 6 - 1.5)) * pixelScale,
          y: (glyphY * 2 + j - 6.5) * pixelScale + titleY - 64,
          color: rowColors[Math.floor(glyphY / 2)],
          opacity: 1,
        });
  });
  return points;
}
__name(title, "title");
