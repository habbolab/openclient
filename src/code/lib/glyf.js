var glyf = { getPath: getPath, parse: parseGlyfTable };
var instructionTable;
var exec;
var execGlyph;
var execComponent;
function Hinting(font) {
  this.font = font;
  this.getCommands = function (glyph) {
    return glyf.getPath(glyph).commands;
  };
  this._fpgmState = this._prepState = void 0;
  this._errorState = 0;
}
__name(Hinting, "Hinting");
function roundOff(value) {
  return value;
}
__name(roundOff, "roundOff");
function roundToGrid(value) {
  return Math.sign(value) * Math.round(Math.abs(value));
}
__name(roundToGrid, "roundToGrid");
function roundToDoubleGrid(value) {
  return (Math.sign(value) * Math.round(Math.abs(value * 2))) / 2;
}
__name(roundToDoubleGrid, "roundToDoubleGrid");
function roundToHalfGrid(value) {
  return Math.sign(value) * (Math.round(Math.abs(value) + 0.5) - 0.5);
}
__name(roundToHalfGrid, "roundToHalfGrid");
function roundUpToGrid(value) {
  return Math.sign(value) * Math.ceil(Math.abs(value));
}
__name(roundUpToGrid, "roundUpToGrid");
function roundDownToGrid(value) {
  return Math.sign(value) * Math.floor(Math.abs(value));
}
__name(roundDownToGrid, "roundDownToGrid");
