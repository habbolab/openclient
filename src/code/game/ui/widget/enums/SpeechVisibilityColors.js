var SpeechVisibilityColors = class {
  static {
    __name(this, "SpeechVisibilityColors");
  }
  static COLORS = [6600182, 6737322, 15975495, 11771355, 15699855, 15966817, 14518460, 5229523, 15067631];
  static get palette() {
    return [...this.COLORS];
  }
  static isValid(colorId) {
    return colorId >= 0 && colorId < this.COLORS.length;
  }
  static color(colorId) {
    return this.COLORS[this.isValid(colorId) ? colorId : 0];
  }
  static id(color) {
    return this.COLORS.indexOf(color);
  }
};
