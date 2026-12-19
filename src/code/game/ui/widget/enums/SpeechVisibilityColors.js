var SpeechVisibilityColors = class {
  static {
    __name(this, "SpeechVisibilityColors");
  }
  static COLORS = [6600182, 6737322, 15975495, 11771355, 15699855, 15966817, 14518460, 5229523, 15067631];
  static get palette() {
    return [...this.COLORS];
  }
  static isValid(e) {
    return e >= 0 && e < this.COLORS.length;
  }
  static color(e) {
    return this.COLORS[this.isValid(e) ? e : 0];
  }
  static id(e) {
    return this.COLORS.indexOf(e);
  }
};
