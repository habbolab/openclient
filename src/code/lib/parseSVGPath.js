function parseSVGPath(pathData, graphicsPath) {
  let commands = parse(pathData);
  let subpathStack = [];
  let subpath = null;
  let currentX = 0;
  let currentY = 0;
  for (let i = 0; i < commands.length; i++) {
    let segment = commands[i];
    let commandType = segment[0];
    let args = segment;
    switch (commandType) {
      case "M":
        currentX = args[1];
        currentY = args[2];
        graphicsPath.moveTo(currentX, currentY);
        break;
      case "m":
        currentX += args[1];
        currentY += args[2];
        graphicsPath.moveTo(currentX, currentY);
        break;
      case "H":
        currentX = args[1];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "h":
        currentX += args[1];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "V":
        currentY = args[1];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "v":
        currentY += args[1];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "L":
        currentX = args[1];
        currentY = args[2];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "l":
        currentX += args[1];
        currentY += args[2];
        graphicsPath.lineTo(currentX, currentY);
        break;
      case "C":
        currentX = args[5];
        currentY = args[6];
        graphicsPath.bezierCurveTo(args[1], args[2], args[3], args[4], currentX, currentY);
        break;
      case "c":
        graphicsPath.bezierCurveTo(
          currentX + args[1],
          currentY + args[2],
          currentX + args[3],
          currentY + args[4],
          currentX + args[5],
          currentY + args[6],
        );
        currentX += args[5];
        currentY += args[6];
        break;
      case "S":
        currentX = args[3];
        currentY = args[4];
        graphicsPath.bezierCurveToShort(args[1], args[2], currentX, currentY);
        break;
      case "s":
        graphicsPath.bezierCurveToShort(currentX + args[1], currentY + args[2], currentX + args[3], currentY + args[4]);
        currentX += args[3];
        currentY += args[4];
        break;
      case "Q":
        currentX = args[3];
        currentY = args[4];
        graphicsPath.quadraticCurveTo(args[1], args[2], currentX, currentY);
        break;
      case "q":
        graphicsPath.quadraticCurveTo(currentX + args[1], currentY + args[2], currentX + args[3], currentY + args[4]);
        currentX += args[3];
        currentY += args[4];
        break;
      case "T":
        currentX = args[1];
        currentY = args[2];
        graphicsPath.quadraticCurveToShort(currentX, currentY);
        break;
      case "t":
        currentX += args[1];
        currentY += args[2];
        graphicsPath.quadraticCurveToShort(currentX, currentY);
        break;
      case "A":
        currentX = args[6];
        currentY = args[7];
        graphicsPath.arcToSvg(args[1], args[2], args[3], args[4], args[5], currentX, currentY);
        break;
      case "a":
        currentX += args[6];
        currentY += args[7];
        graphicsPath.arcToSvg(args[1], args[2], args[3], args[4], args[5], currentX, currentY);
        break;
      case "Z":
      case "z":
        graphicsPath.closePath();
        if (subpathStack.length > 0) {
          subpath = subpathStack.pop();
          if (subpath) {
            currentX = subpath.startX;
            currentY = subpath.startY;
          } else {
            currentX = 0;
            currentY = 0;
          }
        }
        subpath = null;
        break;
      default:
        warn(`Unknown SVG path command: ${commandType}`);
    }
    if (commandType !== "Z" && commandType !== "z" && subpath === null) {
      subpath = { startX: currentX, startY: currentY };
      subpathStack.push(subpath);
    }
  }
  return graphicsPath;
}
var initParseSVGPath = __esm(() => {
  "use strict";

  initParse();
  initWarn();
  __name(parseSVGPath, "parseSVGPath");
});
