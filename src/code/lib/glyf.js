var glyf = { getPath: getPath, parse: parseGlyfTable };
var instructionTable;
var exec;
var execGlyph;
var execComponent;
function Hinting(font) {
  this.font = font;
  this.getCommands = function (e) {
    return glyf.getPath(e).commands;
  };
  this._fpgmState = this._prepState = void 0;
  this._errorState = 0;
}
__name(Hinting, "Hinting");
function roundOff(i) {
  return i;
}
__name(roundOff, "roundOff");
function roundToGrid(i) {
  return Math.sign(i) * Math.round(Math.abs(i));
}
__name(roundToGrid, "roundToGrid");
function roundToDoubleGrid(i) {
  return (Math.sign(i) * Math.round(Math.abs(i * 2))) / 2;
}
__name(roundToDoubleGrid, "roundToDoubleGrid");
function roundToHalfGrid(i) {
  return Math.sign(i) * (Math.round(Math.abs(i) + 0.5) - 0.5);
}
__name(roundToHalfGrid, "roundToHalfGrid");
function roundUpToGrid(i) {
  return Math.sign(i) * Math.ceil(Math.abs(i));
}
__name(roundUpToGrid, "roundUpToGrid");
function roundDownToGrid(i) {
  return Math.sign(i) * Math.floor(Math.abs(i));
}
__name(roundDownToGrid, "roundDownToGrid");
