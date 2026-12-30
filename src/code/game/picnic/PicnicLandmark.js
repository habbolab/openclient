var kangarooArt = [
  "                                    y    y",
  "                                    yy  yy",
  "                                    yyo yo",
  "                                     yoyyo",
  "                                      yyy",
  "                                      gyygg",
  "                                      gyy  gg",
  "                                     gyyy  ygggg",
  "                                    gyyyyyyyyyyyo",
  "                                   gyyyyyyyyoogg",
  "                                  gyyyywgggg",
  "                                gyyyyyww",
  "                              gyyyyyyww",
  "                           gggyyyyyywww",
  "                        gggyyyyyyyyywww",
  "                      ggyyyyyyyyyyywwygggg",
  "                     gyyyyyyyyyyyyywwyyoyygg",
  "                    gyyyyyyyyyyyywwwyyo   yy",
  "                   gyyyyyooooyyywwww yo   yo",
  "                  gyyyyoyyyyyoowwww  oo",
  "                 gyyyyoyyyyyyyowww",
  "                gyyyyooyyyyyyyowo",
  "              ggyyyyyooyyyyyyyo",
  "            ggyyyyyyyooyyyyyyo",
  "         gggyyyyyooo  oyyyyyo",
  "     ggggyyyyyooo      oyyyyoo",
  "yyyyyyyyyoooo         oyyyoooo",
  " oooooooo           oyyyo   oo",
  "                   oyyyo     ooooooo",
  "                   oyyyyoooo  oooooooo",
  "                    oyyyyyyyyoo",
  "                      oooooooooo",
];
var kangarooPalette = { g: goldPalette[0], y: goldPalette[2], o: goldPalette[3], w: colorCream };
var kangarooStars = [
  [-123, 17],
  [-145, 41],
  [-113, 43],
  [-135, 72],
  [-133, 50],
];
var gateCrestArt = [
  "             *             ",
  "           *****           ",
  "    +    +   *   +    +    ",
  "   ++   ++  +*+  ++   ++   ",
  "  +++  +++ ++*++ +++  +++  ",
  " ++ + ++ +  +*+  + ++ + ++ ",
  "   +++++ +  +++  + +++++   ",
  "   +++ +++ +++++ +++ +++   ",
  "   + + + + +++++ + + + +   ",
  "  +  + + ++++++++  + +  +  ",
];
var canalHouses = [
  [10, 32, "step", "#ff724b"],
  [11, 42, "bell", icePalette[2]],
  [10, 36, "peak", "#ffcb36"],
  [12, 46, "step", colorRose],
  [10, 32, "bell", colorMint],
  [11, 40, "peak", "#ff9242"],
  [10, 34, "step", "#a885ff"],
];
var PicnicLandmark = class {
  constructor(stop) {
    this._stop = stop;
    this._points_ = title(stop.city, 102, 1.76, stop.australia ? motifPalettes.roo : motifPalettes[stop.motif]);
    this._titleLength = this._points_.length;
  }
  static {
    __name(this, "PicnicLandmark");
  }
  _points_;
  _titleLength;
  _count = 0;
  point(x, y, color, opacity = 1) {
    let particle = (this._points_[this._count++] ??= { x, y, color, opacity });
    particle.x = x;
    particle.y = y - 64;
    particle.color = color;
    particle.opacity = opacity;
  }
  project(progress) {
    this._count = this._titleLength;
    let phase = progress * tau;
    switch (this._stop.motif) {
      case "sugarloaf":
        this.sugarloaf(progress);
        break;
      case "bigBen":
        this.bigBen(progress);
        break;
      case "cathedral":
        this.helsinkiCathedral(phase);
        break;
      case "bosphorus":
        this.bosphorus(phase);
        break;
      case "gate":
        this.brandenburgGate(progress);
        break;
      case "sol":
        this.puertaDelSol(progress);
        break;
      case "colosseum":
        this.colosseum(progress);
        break;
      case "canal":
        this.amsterdamCanal(progress);
        break;
      case "roo":
        this.sydneyKangaroo(progress);
        break;
      case "island":
        this.island(phase);
        break;
      case "peak":
        this.peak(progress);
        break;
      case "flower":
        this.flower(phase);
        break;
      case "clock":
        this.clock(progress);
        break;
      case "aurora":
        this.aurora(phase);
        break;
      case "tower":
        this.tower(phase);
        break;
      case "sail":
        this.sail(phase);
        break;
      case "bridge":
        this.bridge(phase);
        break;
      case "spire":
        this.spire(phase);
        break;
      case "ball":
        this.ball(progress);
        break;
    }
    this._points_.length = this._count;
    return this._points_;
  }
  row(startX, endX, y, color, opacity = 1) {
    for (let i = startX; i <= endX; i += 2) this.point(i, y, color, opacity);
  }
  sugarloaf(progress) {
    let phase = progress * tau;
    this.sun(-84, 26 - 5 * Math.sin(phase / 2), 16);
    for (let [peakX, peakDrop, peakScale] of [
      [-69, 20, 27],
      [49, 53, 29],
    ])
      for (let i = 0; i <= 44; i++) {
        let fraction = i / 44;
        let y = 66 - peakDrop * Math.cos((fraction * Math.PI) / 2);
        let halfWidth = peakScale * (0.63 * Math.sin((fraction * Math.PI) / 2) + 0.62 * fraction ** 5);
        let centerX = peakX + 6 * fraction * fraction;
        this.point(centerX - halfWidth, y, colorPaleYellow);
        this.point(centerX + halfWidth, y, colorMint);
        if (i > 6 && i % 2 === 0)
          for (let j = 1; j < 8; j++)
            this.point(centerX - halfWidth + (halfWidth * j) / 4, y, j < 3 ? "#99fc43" : "#16dca2", 0.8 - j * 0.07);
      }
    let cableHeight = __name((fraction) => 38 - 32 * fraction + 20 * fraction * (1 - fraction), "cableCarHeight");
    for (let i = 0; i <= 60; i++) this.point(-69 + (118 * i) / 60, cableHeight(i / 60), icePalette[0], 0.84);
    for (let stationX of [-69, 49]) {
      let stationY = stationX < 0 ? 38 : 6;
      this.row(stationX - 4, stationX + 4, stationY, colorCream);
      for (let i = stationY + 2; i <= stationY + 8; i += 2) this.point(stationX, i, goldPalette[1]);
    }
    let carProgress = 0.32 + 0.43 * smoothstep(progress);
    let carX = -69 + 118 * carProgress;
    let carY = cableHeight(carProgress);
    for (let i = 1; i <= 3; i++) this.point(carX, carY + 2 * i, colorCream);
    this.row(carX - 8, carX + 8, carY + 7, "#ff4445");
    for (let i = 9; i <= 13; i += 2)
      for (let j = -8; j <= 8; j += 2) this.point(carX + j, carY + i, j % 8 ? icePalette[1] : colorCream);
    this.row(carX - 8, carX + 8, carY + 15, "#ff4445");
    this.row(carX - 6, carX + 6, carY + 17, colorRose);
    for (let i = -48; i <= 48; i++) {
      let waveOffset = 2.6 * Math.sin(i * 0.36 + phase);
      for (let j = 0; j < 4; j++)
        this.point(
          2 * i,
          69 + j * 4 + waveOffset,
          j === 0 ? colorCream : icePalette[j],
          0.8 + 0.2 * Math.cos(i * 0.22 - phase),
        );
    }
  }
  clockFace(progress, centerY, radius, rimColor, hourMarkColor) {
    for (let i = 0; i < 60; i++) {
      let tickAngle = (i * tau) / 60;
      this.point(radius * Math.sin(tickAngle), centerY - radius * Math.cos(tickAngle), rimColor);
      if (i % 5 === 0) {
        this.point((radius - 3) * Math.sin(tickAngle), centerY - (radius - 3) * Math.cos(tickAngle), hourMarkColor);
      }
    }
    let minuteHandAngle = tau * (smoothstep(progress, 0, 0.94) - 1);
    for (let handSlowdown of [1, 12]) {
      let handAngle = minuteHandAngle / handSlowdown;
      let handLength = (radius - (handSlowdown === 1 ? 3 : 7)) / 2;
      for (let i = 1; i <= handLength; i++) {
        let handDistance = i * 1.8;
        this.point(
          handDistance * Math.sin(handAngle),
          centerY - handDistance * Math.cos(handAngle),
          handSlowdown === 1 ? colorCream : icePalette[1],
        );
      }
    }
    this.point(0, centerY, colorCream);
  }
  bigBen(progress) {
    let phase = tau * progress;
    for (let i = 4; i <= 16; i += 2) {
      this.point(0, i, goldPalette[1]);
      if (i >= 10) {
        this.row(10 - i, i - 10, i, colorMint);
      }
    }
    for (let side of [-1, 1]) {
      for (let i = 18; i <= 22; i += 2) this.point(side * 4, i, colorCream);
      for (let i = 0; i < 6; i++) {
        let tierHalfWidth = 6 + 2 * i;
        this.point(side * tierHalfWidth, 23 + i * 1.5, goldPalette[1]);
        for (let j = 1; j < tierHalfWidth; j += 2) this.point(side * j, 23 + i * 1.5, colorMint, 0.7);
      }
      for (let i = 0; i < 3; i++) {
        let shaftX = side * (17 + 2 * i);
        for (let j = 27 + 2 * i; j <= 82; j += 2) this.point(shaftX, j, goldPalette[i], i === 1 ? 0.48 : 0.9);
      }
      for (let i = 0; i < 9; i++) {
        let bayX = 26 + 8 * i;
        let isLowBay = i % 4 === 3;
        let windowStartY = isLowBay ? 50 : 63;
        let litOpacity = 0.25 + 0.75 * smoothstep(progress, 0.65 - i * 0.08, 0.84 - i * 0.08);
        if (isLowBay) for (let j = 50; j <= 63; j += 2) this.point(side * (bayX + 4), j, goldPalette[2]);
        for (let j = windowStartY; j <= 81; j += 2) {
          this.point(side * (bayX - 4), j, goldPalette[2]);
          if (j > windowStartY + 2 && j !== 73) {
            this.point(side * bayX, j, colorPaleYellow, litOpacity);
          }
        }
        let arcHalfWidth = isLowBay ? 4 : 2;
        for (let j = -arcHalfWidth; j <= arcHalfWidth; j++)
          this.point(
            side * (bayX + (j * 4) / arcHalfWidth),
            windowStartY - (arcHalfWidth - Math.abs(j)) * (isLowBay ? 2 : 1.5),
            isLowBay ? icePalette[1] : colorAmber,
          );
        for (let j = -2; j <= 2; j++) this.point(side * (bayX + 2 * j), 73, goldPalette[3], 0.65);
      }
      for (let i = 3; i <= 15; i += 4) for (let j = 70; j <= 82; j += 2) this.point(side * i, j, goldPalette[2], 0.85);
    }
    this.row(-22, 22, 32, goldPalette[0]);
    this.row(-22, 22, 66, goldPalette[0]);
    this.row(-96, 96, 83, colorAmber);
    this.clockFace(progress, 49, 15, icePalette[0], goldPalette[1]);
    for (let side of [-1, 1])
      for (let i = 0; i < 3; i++) {
        let lampOpacity = Math.max(0, Math.cos(phase * 2 - i * 1.25)) ** 2;
        for (let j = -6; j <= 6; j++)
          this.point(side * (32 + 6 * i - j * j * 0.18), 30 + j * 2, goldPalette[1], lampOpacity);
      }
  }
  dome(centerX, baseY, radiusX, height, color) {
    let ringCount = Math.ceil(height * 0.8);
    for (let i = 0; i <= ringCount; i++) {
      let ringAngle = (i * Math.PI) / (2 * ringCount);
      let ringRadius = radiusX * Math.sin(ringAngle);
      let ringY = baseY - height * Math.cos(ringAngle);
      for (let j = -2; j <= 2; j++)
        this.point(centerX + (ringRadius * j) / 2, ringY, color, Math.abs(j) === 2 ? 1 : 0.48);
    }
    this.row(centerX - radiusX, centerX + radiusX, baseY, color);
  }
  helsinkiCathedral(phase) {
    for (let i = -54; i <= 54; i++) {
      let absX = Math.abs(i);
      if (absX < 12) continue;
      let ridgeY = 25 + 6 * Math.cos(i * 0.15 + phase) + 3 * Math.sin(i * 0.25 - phase) + 6 * smoothstep(absX, 33, 47);
      let edgeFade = smoothstep(absX, 12, 24) * (1 - smoothstep(absX, 45, 55));
      for (let j = 0; j < 10; j++) {
        let layerY = ridgeY - 1.35 * j;
        let layerFade = 1 - smoothstep(layerY, 24, 30) * (1 - smoothstep(absX, 19, 26));
        this.point(i * 2 + 0.5 * j, layerY, j < 4 ? colorMint : icePalette[3], (1 - j / 11) * edgeFade * layerFade);
      }
    }
    for (let domeX of [-55, -34, 0, 34, 55]) {
      let isCentral = domeX === 0;
      let domeRadius = isCentral ? 15 : 7;
      let domeHeight = isCentral ? 14 : 7;
      let domeBaseY = isCentral ? 28 : Math.abs(domeX) === 34 ? 43 : 48;
      let drumTopY = domeBaseY - domeHeight;
      this.dome(domeX, domeBaseY, domeRadius, domeHeight, colorMint);
      for (let i = 2; i <= (isCentral ? 10 : 6); i += 2) this.point(domeX, drumTopY - i, goldPalette[1]);
      this.row(domeX - 2, domeX + 2, drumTopY - (isCentral ? 7 : 4), goldPalette[1]);
      this.row(domeX - domeRadius - 1, domeX + domeRadius + 1, domeBaseY + 2, colorCream);
      for (let i = isCentral ? -15 : -6; i <= domeRadius; i += isCentral ? 5 : 4)
        for (let j = domeBaseY + 4; j <= (isCentral ? 40 : 56); j += 2) this.point(domeX + i, j, icePalette[0]);
    }
    for (let side of [-1, 1]) {
      for (let i = 0; i <= 15; i++) {
        this.point(side * i * 2, 40 + i * 0.85, colorCream);
        this.point(side * i * 2, 43 + i * 0.85, icePalette[2], 0.6);
      }
      for (let i = 30; i <= 68; i += 2)
        if ((this.point(i * side, 58, colorCream), this.point(i * side, 60, icePalette[2]), i % 6 === 0))
          for (let j = 63; j <= 73; j += 2) this.point(i * side, j, icePalette[0]);
        else if (i % 6 === 2) for (let j = 65; j <= 69; j += 2) this.point(i * side, j, goldPalette[1], 0.72);
      for (let columnOffset of [5, 14, 23]) {
        this.row(columnOffset * side - 3, columnOffset * side + 3, 58, colorCream);
        for (let i = 60; i <= 74; i += 2) {
          this.point(columnOffset * side - 1, i, colorCream);
          this.point(columnOffset * side + 1, i, icePalette[1]);
        }
      }
    }
    this.row(-30, 30, 55, colorCream);
    this.row(-70, 70, 76, colorCream);
    for (let i = 0; i < 3; i++) this.row(-32 - i * 5, 32 + i * 5, 78 + 2 * i, icePalette[i + 1]);
  }
  bosphorus(phase) {
    this.dome(0, 31, 16, 13, icePalette[1]);
    for (let i = 11; i <= 17; i += 2) this.point(0, i, goldPalette[1]);
    for (let side of [-1, 1]) {
      this.dome(side * 20, 38, 8, 6, icePalette[2]);
      this.dome(side * 81, 37, 8, 8, icePalette[3]);
      for (let minaretOffset of [31, 43, 92]) {
        let minaretX = side * minaretOffset;
        let minaretBaseY = minaretOffset === 31 ? 5 : minaretOffset === 43 ? 13 : 19;
        for (let i = minaretBaseY; i <= (minaretOffset === 92 ? 49 : minaretOffset === 43 ? 36 : 42); i += 2) {
          let taper = Math.min(1, (i - minaretBaseY) / 8);
          this.point(minaretX - taper, i, i < minaretBaseY + 8 ? goldPalette[1] : icePalette[1]);
          this.point(minaretX + taper, i, icePalette[3]);
        }
        for (let balconyOffset of [10, 18])
          this.row(minaretX - 3, minaretX + 3, minaretBaseY + balconyOffset, colorCream);
      }
      for (let i = 2; i <= 26; i += 4)
        for (let j = i < 12 ? 34 : 40; j <= 48 - 23 * (i / 56) ** 2; j += 2)
          this.point(i * side, j, goldPalette[1], j <= 40 ? 0.86 : 0.48);
      for (let i = 76; i <= 88; i += 4)
        for (let j = 39; j <= 25 + (i - 56) * 0.62; j += 2) this.point(i * side, j, icePalette[0], 0.55);
    }
    for (let i = -52; i <= 52; i++) {
      let x = i * 2;
      let absX = Math.abs(x);
      let arcY = absX <= 56 ? 51 - 23 * (absX / 56) ** 2 : 28 + (absX - 56) * 0.62;
      let pulse = 0.5 + 0.5 * Math.cos(x * 0.058 - phase * 2);
      this.point(x, arcY, colorRose);
      this.point(x, 60, goldPalette[1]);
      this.point(x, 62, colorCream, 0.32 + 0.68 * pulse);
      if (absX === 56)
        for (let j = 20; j <= 71; j += 2) {
          this.point(x - 1, j, colorCream);
          this.point(x + 1, j, colorRose);
        }
      else if (i % 3 === 0) for (let j = arcY + 2; j < 59; j += 2) this.point(x, j, "#ff5447", 0.42 + 0.58 * pulse);
      for (let j = 0; j < 4; j++) {
        let wobble = Math.sin(i / 4 + phase + j);
        let isEmphasized = Math.abs(absX - 56) < 6 || (absX < 21 && i % 3 === 0);
        this.point(
          x + wobble * 2,
          71 + j * 3 + wobble,
          isEmphasized ? goldPalette[1] : icePalette[(j % 2) + 2],
          0.55 + wobble * 0.35,
        );
      }
    }
  }
  brandenburgGate(progress) {
    let shimmerPhase = progress * 2 * tau - 2.45;
    for (let [rowIndex, rowText] of gateCrestArt.entries()) {
      let revealOpacity = smoothstep(progress, 0.35 - rowIndex * 0.025, 0.6 - rowIndex * 0.025);
      for (let i = 0; i < rowText.length; i++)
        if (rowText[i] !== " ") {
          this.point((i - 13) * 1.9, 5 + rowIndex * 2, rowText[i] === "*" ? colorPaleYellow : colorMint, revealOpacity);
        }
    }
    this.row(-44, 44, 25, goldPalette[1]);
    this.row(-44, 44, 27, colorAmber, 0.7);
    this.row(-64, 64, 29, colorCream);
    this.row(-62, 62, 31, goldPalette[2]);
    for (let i = -56; i <= 56; i += 4) {
      this.point(i, 34, goldPalette[2], 0.65 + 0.35 * Math.cos(i * 0.07 - shimmerPhase));
      this.point(i, 36, goldPalette[3]);
    }
    this.row(-60, 60, 39, goldPalette[0]);
    for (let side of [-1, 1]) {
      for (let columnOffset of [12, 32, 52]) {
        let columnX = columnOffset * side;
        let glow = Math.max(0, Math.cos(shimmerPhase - columnX * 0.047)) ** 4;
        this.row(columnX - 6, columnX + 6, 41, goldPalette[1]);
        this.row(columnX - 4, columnX + 4, 43, colorAmber);
        for (let i = 0; i < 17; i++) {
          let y = 45 + 2 * i;
          let halfWidth = 3 + i / 16;
          this.point(columnX - halfWidth, y, colorPaleYellow, 0.75 + glow * 0.25);
          this.point(columnX - 1, y, goldPalette[1], 0.15 + glow * 0.85);
          this.point(columnX + 1, y, colorAmber, 0.12 + glow * 0.88);
          this.point(columnX + halfWidth, y, goldPalette[3]);
        }
        this.row(columnX - 5, columnX + 5, 79, goldPalette[1]);
      }
      for (let i = 60; i <= 90; i += 2) {
        this.point(i * side, 55 - (15 - Math.abs(75 - i)) * 0.4, goldPalette[1]);
        this.point(i * side, 58, colorAmber);
      }
      for (let i = 64; i <= 88; i += 8) for (let j = 61; j <= 79; j += 2) this.point(i * side, j, goldPalette[2], 0.83);
    }
    this.row(-92, 92, 81, goldPalette[0]);
    this.row(-62, 62, 83, goldPalette[3]);
  }
  puertaDelSol(progress) {
    let sunRise = smoothstep(progress, 0.78, 0.94);
    for (let i = 4; i <= 14; i += 2) this.point(0, i, colorAmber);
    for (let i = 0; i < 10; i++) {
      let angle = (i * tau) / 10;
      this.point(3 * Math.cos(angle), 6 + 6 * sunRise + 3 * Math.sin(angle), goldPalette[1]);
    }
    for (let i = -14; i <= 14; i += 2) {
      this.point(i, 14 + Math.abs(i) * 0.42, icePalette[1]);
      this.point(i, 22, icePalette[2]);
    }
    for (let side of [-1, 1]) {
      for (let i = 24; i <= 30; i += 2) {
        this.point(side * 10, i, colorCream);
        this.point(side * 6, i, colorAmber);
      }
      for (let i = 34; i <= 72; i += 2) {
        this.point(side * 21, i, goldPalette[0]);
        this.point(side * 23, i, colorRose);
      }
      for (let i = 25; i <= 55; i += 2) {
        this.point(side * i, 55 + (i - 25) * 0.23, icePalette[2]);
        this.point(side * i, 64, colorCream);
        this.point(side * i, 80, colorRose);
      }
      for (let i = 28; i <= 52; i += 8)
        for (let j = 67; j <= 77; j += 2) {
          this.point(side * i, j, "#ff5447");
          if (j < 75) {
            this.point(side * (i + 4), j, goldPalette[1]);
          }
        }
    }
    this.row(-24, 24, 32, colorCream);
    this.row(-24, 24, 73, colorCream);
    this.row(-26, 26, 76, goldPalette[2]);
    this.row(-28, 28, 80, colorRose);
    this.clockFace(progress, 52, 17, goldPalette[1], colorCream);
    for (let i = 0; i < 12; i++) {
      let side = i < 6 ? 1 : -1;
      let spread = ((i % 6) - 2.5) * 0.4;
      let reveal = smoothstep(progress, i / 14, (i + 1) / 14);
      let x = side * (42 + 50 * Math.cos(spread) + 4 * Math.sin(reveal * Math.PI));
      let y = 44 + side * 39 * Math.sin(spread);
      let opacity = 0.28 + 0.72 * reveal;
      for (let j = -2; j <= 2; j++)
        for (let k = -2; k <= 2; k++) {
          if (j * j + k * k > 5) continue;
          let color = j === -1 && k === -1 ? colorCream : j + k < 0 ? "#dbff53" : "#56e52d";
          this.point(x + k * 2, y + j * 2, color, opacity);
        }
      this.point(x + 2, y - 6, colorMint, opacity);
      this.point(x + 4, y - 7, colorMint, opacity);
    }
  }
  colosseum(progress) {
    for (let i = 0; i <= 42; i++) {
      let fraction = i / 42;
      let x = 6 + 75 * fraction;
      let y = 33 + 6 * fraction ** 3;
      this.point(x, y, colorAmber, 0.8);
      this.point(x, y + 3, goldPalette[3], 0.56);
      if (i % 3) {
        this.point(x, y + 5, "#ff6849", 0.5);
      }
    }
    for (let i = 0; i < 15; i++) {
      let leftX = 84 * Math.sin((i - 7.5) * 0.17);
      let rightX = 84 * Math.sin((i - 6.5) * 0.17);
      let arcWidth = rightX - leftX;
      let centerX = (leftX + rightX) / 2;
      let topY = 82 - 13 * (centerX / 83) ** 2;
      let tierHeight = 17 - 0.6 * (centerX / 83) ** 2;
      let tierCount = i < 9 ? 3 : 2;
      let archCount = Math.ceil(arcWidth / 2);
      for (let j = 0; j < tierCount; j++) {
        let tierY = topY - j * tierHeight;
        let glow = 0.14 + 0.86 * (0.5 + 0.5 * Math.cos(progress * tau * 1.6 - i * 0.43 - j * 0.7)) ** 3;
        for (let k = 0; k < archCount; k++) {
          let archFraction = k / archCount;
          let archX = leftX + archFraction * arcWidth;
          let archY = tierY - ((archFraction - 0.5) * centerX * arcWidth * 26) / 83 ** 2;
          this.point(archX, archY, goldPalette[2]);
          this.point(archX, archY - tierHeight + 2, "#ff744d", 0.8);
        }
        for (let k = 1; k <= 7; k++) {
          this.point(leftX, tierY - k * 2, goldPalette[0], 0.88);
          this.point(leftX + 2, tierY - k * 2, goldPalette[3], 0.64);
        }
        for (let k = 0; k <= archCount; k++) {
          let ovalAngle = (Math.PI * k) / archCount;
          let ovalOffsetX = Math.cos(ovalAngle) * arcWidth * 0.34;
          let ovalY = tierY - 8 - Math.sin(ovalAngle) * 5;
          this.point(centerX + ovalOffsetX, ovalY, colorPaleYellow, 0.4 + 0.6 * glow);
          this.point(centerX + ovalOffsetX * 0.72, ovalY + 2, "#ff6038", glow);
        }
        for (let k = 1; k <= 4; k++) this.point(centerX + arcWidth * 0.32, tierY - k * 2, colorAmber, glow);
      }
      let baseY = topY - tierCount * tierHeight;
      for (let j = 0; j < archCount; j++) {
        let fraction = j / archCount;
        let x = leftX + arcWidth * fraction;
        let y = baseY - ((fraction - 0.5) * centerX * arcWidth * 26) / 83 ** 2;
        this.point(x, y, goldPalette[0]);
        if (tierCount === 2) continue;
        let pillarHeight = 13 - Math.max(0, x + 13) * 0.34;
        for (let k = 2; k < pillarHeight; k += 2)
          if (!(k >= 4 && k <= 8 && fraction > 0.3 && fraction < 0.7)) {
            this.point(x, y - k, k < 5 ? goldPalette[3] : colorAmber, 0.68);
          }
        this.point(x, y - pillarHeight, goldPalette[0]);
      }
    }
  }
  amsterdamCanal(progress) {
    let phase = progress * tau;
    let cursorX = -86;
    for (let [houseIndex, [halfWidth, height, gableStyle, color]] of canalHouses.entries()) {
      let centerX = cursorX + halfWidth;
      let topY = 65 - height;
      cursorX += halfWidth * 2 + 4;
      for (let i = topY; i <= 65; i += 2) {
        this.point(centerX - halfWidth, i, color);
        this.point(centerX + halfWidth, i, color);
      }
      for (let side of [-1, 1])
        for (let i = 0; i <= 7; i++) {
          let gableFraction = i / 7;
          let gableHalfWidth =
            gableStyle === "step"
              ? halfWidth - 2 * Math.floor(i / 2)
              : gableStyle === "bell"
                ? 3 + (halfWidth - 3) * (1 - gableFraction) ** 3
                : halfWidth * (1 - gableFraction);
          this.point(centerX + side * gableHalfWidth, topY - 1.8 * i, colorCream);
          this.point(centerX + side * (gableHalfWidth - 1.5), topY - 1.8 * i + 1.5, color, 0.86);
        }
      if (gableStyle !== "peak") {
        this.row(centerX - 3, centerX + 3, topY - 13, colorCream);
      }
      this.point(centerX, topY - 4, colorPaleYellow);
      this.point(centerX, topY - 2, colorPaleYellow);
      let floorCount = Math.floor(height / 10);
      this.row(centerX - halfWidth, centerX + halfWidth, 65, color);
      for (let i = 0; i < floorCount; i++) {
        let floorY = 57 - 10 * i;
        this.row(centerX - halfWidth + 2, centerX + halfWidth - 2, floorY - 3, color, 0.6);
        for (let j = -1; j <= 1; j++) {
          let isDoor = i === 0 && j === 0;
          let windowX = centerX + j * 6;
          let windowDelay = ((houseIndex * 13 + i * 5 + j * 3 + 17) % 29) / 39;
          let windowOpacity = isDoor ? 1 : 0.16 + 0.84 * smoothstep(progress, windowDelay, windowDelay + 0.12);
          for (let k = 0; k < (isDoor ? 4 : 3); k++) {
            this.point(windowX - 1, floorY + 2 * k, isDoor ? color : colorPaleYellow, windowOpacity);
            this.point(windowX + 1, floorY + 2 * k, isDoor ? color : goldPalette[2], windowOpacity);
          }
        }
      }
      for (let i = 0; i < 8; i++) {
        let sway = 2 * Math.sin(i * 2 + phase * 2 + houseIndex);
        for (let j = -4; j <= 4; j++) {
          let ripple = 0.5 + 0.5 * Math.cos(phase * 3 + i * 5 + j * 0.66 + houseIndex);
          this.point(centerX + j * 2 + sway, 69 + i * 2, j % 3 ? color : goldPalette[1], ripple * (1 - i / 9));
        }
      }
    }
    for (let i = -54; i <= 54; i++)
      this.point(i * 2, 67 + Math.sin(i / 4 + phase * 2), icePalette[1], 0.64 + 0.35 * Math.cos(i * 0.52 - phase * 2));
  }
  sydneyKangaroo(progress) {
    let hopPhase = (progress * 3) % 1;
    let hopHeight = 4 * hopPhase * (1 - hopPhase);
    let baseX = 104 * smoothstep(progress) - 48;
    for (let [rowIndex, rowText] of kangarooArt.entries())
      for (let i = 0; i < rowText.length; i++) {
        let paletteColor = kangarooPalette[rowText[i]];
        if (!paletteColor) continue;
        let legBlend = smoothstep(rowIndex, 23, 31) * smoothstep(i, 15, 20);
        let tailWeight = 1 - smoothstep(i, 0, 20);
        let x = baseX + (i - 25) * 2.12 - legBlend * 8 * Math.sin(hopPhase * tau) + hopHeight * (15 - rowIndex) * 0.18;
        let y =
          20 + rowIndex * 2.05 - (11 + legBlend * 4) * hopHeight - tailWeight * 7 * Math.cos(hopPhase * tau - i * 0.09);
        this.point(x, y, paletteColor);
      }
    for (let i = 0; i < 38; i++) {
      let burstProgress = Math.min(0.63, hopPhase * 1.8);
      let burstX = 104 * smoothstep(Math.floor(progress * 3) / 3) - 48;
      let sparkAngle = (Math.PI * (i + 1)) / 40;
      let sparkDistance = 42 + ((i * 13) % 34);
      this.point(
        burstX + Math.cos(sparkAngle) * sparkDistance * burstProgress,
        82 - Math.sin(sparkAngle) * sparkDistance * burstProgress + 78 * burstProgress ** 2,
        i % 2 ? colorAmber : colorPaleYellow,
        smoothstep(burstProgress, 0, 0.12) * (1 - smoothstep(burstProgress, 0.19, 0.63)),
      );
    }
    for (let [starIndex, [starX, starY]] of kangarooStars.entries()) {
      let twinkle = 0.7 + 0.3 * Math.cos(progress * 13 + starIndex * 2);
      for (let i = -3; i <= 3; i++) {
        let offset = i * (starIndex === 4 ? 1 : 1.9);
        this.point(starX, starY + offset, icePalette[1], twinkle);
        if (i) {
          this.point(starX + offset * 0.8, starY, colorCream, twinkle);
        }
      }
    }
  }
  sun(centerX, centerY, radius) {
    for (let i = -radius; i <= radius; i += 2)
      for (let j = -radius; j <= radius; j += 2)
        if (j * j + i * i <= radius * radius && (i < 6 || i % 4)) {
          this.point(centerX + j, centerY + i, sunsetPalette[Math.floor(((i + radius) * 3.99) / (2 * radius))]);
        }
  }
  waves(phase) {
    for (let i = -67; i <= 67; i += 2)
      for (let j = 0; j < 3; j++) this.point(i, 72 + j * 5 + 2 * Math.sin(i / 8 + phase + j), icePalette[j + 1]);
  }
  sail(phase) {
    this.waves(phase);
    let boatX = 25 * Math.sin(phase);
    let boatY = 10 + Math.cos(phase * 2) * 2;
    for (let i = 0; i < 24; i++) {
      this.point(boatX, boatY + 2 * i, colorAmber);
      for (let j = 0; j < i / 2; j++) {
        this.point(boatX - 4 - 2 * j, boatY + 2 * i, colorCream);
        if (i > 6) {
          this.point(boatX + 4 + 2 * j, boatY + 2 * i, "#ff4975");
        }
      }
    }
    for (let i = 0; i < 6; i++)
      for (let j = -16 + i; j <= 16 - i; j++)
        this.point(boatX + 2 * j, boatY + 49 + 2 * i, i ? icePalette[2] : colorCream);
  }
  bridge(phase) {
    this.waves(phase);
    for (let i = -84; i <= 84; i += 2) {
      let towerOffset = Math.abs(i) - 48;
      let parabolaY = 48 - 31 * (i / 48) ** 2;
      let cableY = towerOffset > 0 ? 17 + towerOffset : parabolaY;
      this.point(i, 58, colorAmber);
      this.point(i, 60, icePalette[0], 0.6 + 0.4 * Math.cos(i * 0.08 - phase));
      this.point(i, cableY, goldPalette[1]);
      if (i % 8 === 0)
        for (let j = towerOffset === 0 ? 10 : cableY + 2; j < (towerOffset === 0 ? 74 : 57); j += 2)
          this.point(i, j, towerOffset === 0 ? colorCream : goldPalette[3], towerOffset === 0 ? 1 : 0.6);
    }
  }
  spire(phase) {
    for (let i = 0; i < 38; i++) {
      let halfWidth = Math.floor(i / 6) * 2;
      for (let j = -halfWidth; j <= halfWidth; j += 2)
        this.point(
          j,
          8 + 2 * i,
          Math.abs(j) === halfWidth ? colorCream : icePalette[2],
          0.7 + 0.3 * Math.cos(phase - i * 0.2),
        );
    }
    for (let wireX of [-32, -20, 20, 32])
      for (let i = 0; i < 31 - Math.abs(wireX) / 2; i++) {
        this.point(wireX - 4, 82 - i * 2, goldPalette[2]);
        this.point(wireX + 4, 82 - i * 2, goldPalette[2]);
        if (i % 2 === 0) {
          this.point(wireX, 82 - i * 2, colorAmber);
        }
      }
  }
  island(phase) {
    this.sun(0, 39 + 5 * Math.cos(phase), 28);
    this.waves(phase);
    for (let side of [-1, 1]) {
      for (let i = 0; i <= 23; i++) {
        this.point(side * (44 + 11 * (i / 23) ** 2), 28 + i * 2, colorAmber);
        this.point(side * (46 + 11 * (i / 23) ** 2), 28 + i * 2, goldPalette[3]);
      }
      for (let i = -2; i <= 2; i++)
        for (let j = 0; j < 15; j++) {
          let fraction = j / 14;
          let x = side * (44 + i * fraction * 13) + fraction * Math.sin(phase + i) * 4;
          let y = 28 - 39 * fraction + 20 * fraction * fraction + 8 * fraction * i ** 2;
          this.point(x, y, colorMint);
          if (j < 12) {
            this.point(x, y + 2, "#14d997");
          }
        }
    }
  }
  peak(progress) {
    this.sun(46, 50 - 20 * smoothstep(progress), 20);
    for (let i = 0; i <= 27; i++) {
      let halfWidth = 8 + i * 1.35 + i ** 2 * 0.033;
      for (let j = -halfWidth; j <= halfWidth; j += 2) {
        let isSnow = i < 8 + 1.6 * Math.sin(j * 0.7);
        this.point(
          j - 9,
          25 + i * 2,
          isSnow ? colorCream : j < -i ? icePalette[1] : icePalette[3],
          isSnow || j < -i ? 1 : 0.62,
        );
      }
    }
  }
  flower(phase) {
    for (let i = 0; i < 8; i++) {
      let petalAngle = (i * tau) / 8 + phase / 8;
      let petalLength = 30 + 4 * Math.sin(phase * 2);
      for (let j = 0; j < 44; j++) {
        let outlineAngle = (j * tau) / 44;
        let radial = 6 + (petalLength * (1 - Math.cos(outlineAngle))) / 2;
        for (let k = 1; k <= 2; k++) {
          let lateralOffset = Math.sin(outlineAngle) * k * 3.5;
          this.point(
            Math.cos(petalAngle) * radial - Math.sin(petalAngle) * lateralOffset,
            46 + Math.sin(petalAngle) * radial + Math.cos(petalAngle) * lateralOffset,
            k === 1 ? colorRose : "#ffabb1",
          );
        }
      }
    }
    this.sun(0, 46, 8);
  }
  clock(progress) {
    for (let i = 0; i < 120; i++) {
      let tickAngle = (i * tau) / 120;
      for (let j = i % 10 ? 34 : 26; j <= 36; j += 2)
        this.point(Math.sin(tickAngle) * j, 46 - Math.cos(tickAngle) * j, i % 10 ? colorAmber : colorCream);
    }
    for (let handDivisor of [1, 12]) {
      let handAngle = (tau * (smoothstep(progress) - 1)) / handDivisor;
      for (let i = 0; i < (handDivisor === 1 ? 14 : 9); i++)
        this.point(2 * i * Math.sin(handAngle), 46 - 2 * i * Math.cos(handAngle), colorCream);
    }
  }
  aurora(phase) {
    for (let i = -52; i <= 52; i++) {
      let curtainY = 55 + 12 * Math.cos(i * 0.095 + phase) + 6 * Math.sin(i / 5 - phase);
      for (let j = 0; j < 16; j++)
        this.point(i * 2 + j * 0.6, curtainY - 2 * j, j < 7 ? colorMint : icePalette[3], 1 - j / 18);
      this.point(i * 2, 77 - 6 * Math.cos(i / 8) ** 2, icePalette[0]);
    }
  }
  tower(phase) {
    for (let side of [-1, 1]) {
      for (let i = 0; i <= 37; i++) {
        let legX = 1 + (i / 37) ** 2.8 * 32;
        let y = 8 + i * 2;
        let opacity = 0.78 + 0.22 * Math.cos(i * 0.5 - phase * 3);
        for (let j = 0; j <= 3; j++) this.point(side * (legX + (j * i) / 56), y, goldPalette[j], opacity);
        this.point(side * legX * 0.66, y, colorAmber);
        if (i === 21 || i === 30)
          for (let j = 0; j < legX + 7; j += 2) {
            this.point(side * j, y, colorCream);
            this.point(side * j, y + 2, colorAmber);
          }
      }
      for (let i = 1; i < 20; i++) this.point(side * i, 82 - Math.sqrt(400 - i * i) * 0.72, goldPalette[1]);
    }
  }
  ball(progress) {
    let ballCenterY = 33 + 25 * smoothstep(progress, 0.18, 0.91);
    for (let i = 0; i < 38; i++) this.point(0, 8 + i * 2, icePalette[2]);
    for (let i = -10; i <= 10; i++) {
      let latitudeScale = Math.cos((i * Math.PI) / 20);
      for (let j = 0; j < 36; j++) {
        let longitudeAngle = (j / 36 + progress * 0.5) * tau;
        if (!(Math.cos(longitudeAngle) < 0)) {
          this.point(
            25 * latitudeScale * Math.sin(longitudeAngle),
            ballCenterY + 25 * Math.sin((i * Math.PI) / 20),
            (i + j) % 4 === 0 ? colorCream : i % 2 ? icePalette[2] : colorRose,
          );
        }
      }
    }
  }
};
