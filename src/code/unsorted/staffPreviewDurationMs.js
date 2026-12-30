var staffPreviewDurationMs = 4e4;
var buildingLayouts = new Map([
  [
    "picnic_c.png",
    {
      roof: [
        [366, 93],
        [512, 166],
      ],
      panes: [[405, 175, 44, 30, 0]],
    },
  ],
  [
    "picnic_b.png",
    {
      roof: [
        [0, 166],
        [47, 190],
        [365, 31],
        [512, 104],
      ],
      panes: [
        [82, 339, -41, 70, 1],
        [273, 141, -44, 26, 2],
        [416, 117, 44, 30, 3],
      ],
    },
  ],
  [
    "picnic_a.png",
    {
      roof: [
        [0, 104],
        [239, 224],
        [302, 192],
        [444, 263],
      ],
      panes: [
        [2, 166, 74, 29, 4],
        [130, 231, 43, 26, 6],
        [131, 336, 41, 72, 5],
        [246, 230, -16, 22, 7],
        [274, 216, -16, 22, 8],
        [274, 253, -16, 22, 6],
        [246, 304, -16, 22, 9],
      ],
    },
  ],
]);
var digitGlyphs = [
  "01110/11011/11011/11011/11011/11011/01110",
  "00110/01110/00110/00110/00110/00110/01111",
  "11110/00011/00011/01110/11000/11000/11111",
  "11110/00011/00011/01110/00011/00011/11110",
  "11011/11011/11011/11111/00011/00011/00011",
  "11111/11000/11000/11110/00011/00011/11110",
  "01111/11000/11000/11110/11011/11011/01110",
  "11111/00011/00011/00110/00110/01100/01100",
  "01110/11011/11011/01110/11011/11011/01110",
  "01110/11011/11011/01111/00011/00011/11110",
];
function numberPoints(number) {
  let digits = String(number);
  let cellSize = number > 10 ? 5 : number === 10 ? 4 : 6;
  let spread = number > 10 ? 2.16 : 1.85;
  let palette = number > 10 ? goldPalette : icePalette;
  let centerX = ((digits.length * 6 - 1) * cellSize - 1) / 2 + (digits[0] === "1" ? cellSize / 2 : 0);
  let points = [];
  for (let i = 0; i < digits.length; i++) {
    let glyphRows = digitGlyphs[Number(digits[i])].split("/");
    for (let j = 0; j < 7 * cellSize; j++) {
      let color = palette[Math.floor((3.8 * j) / (7 * cellSize))];
      for (let k = 0; k < 5 * cellSize; k++)
        if (glyphRows[Math.floor(j / cellSize)][Math.floor(k / cellSize)] !== "0") {
          points.push({
            x: (i * 6 * cellSize + k - centerX) * spread,
            y: (j - (7 * cellSize - 1) / 2) * spread,
            color,
            opacity: 1,
          });
        }
    }
  }
  return points;
}
__name(numberPoints, "numberPoints");
