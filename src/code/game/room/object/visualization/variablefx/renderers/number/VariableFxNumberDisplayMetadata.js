var VariableFxNumberDisplayMetadata = class {
  static {
    __name(this, "VariableFxNumberDisplayMetadata");
  }
  static getRecolorableDesign(e) {
    let t = this.digit;
    switch (e) {
      case "blocky":
        return {
          design: e,
          digitHeight: 22,
          digitSpacing: 3,
          iconContentYOffsetPx: 0,
          iconOverlapPx: -6,
          digits: [
            t("0", 0, 13),
            t("1", 14, 9),
            t("2", 24, 13),
            t("3", 38, 13),
            t("4", 52, 13),
            t("5", 66, 13),
            t("6", 80, 13),
            t("7", 94, 13),
            t("8", 108, 13),
            t("9", 122, 13),
            t("-", 136, 13),
          ],
          layers: {
            numbers: "variablefx_number_blocky_numbers",
            darkening: "variablefx_number_blocky_darkening",
            lighting: "variablefx_number_blocky_lighting",
          },
        };
      case "shalimar":
        return {
          design: e,
          digitHeight: 23,
          digitSpacing: 3,
          iconContentYOffsetPx: 0,
          iconOverlapPx: -6,
          digits: [
            t("0", 0, 17),
            t("1", 18, 17),
            t("2", 36, 17),
            t("3", 54, 17),
            t("4", 72, 17),
            t("5", 90, 17),
            t("6", 108, 17),
            t("7", 126, 17),
            t("8", 144, 17),
            t("9", 162, 17),
            t("-", 180, 17),
          ],
          layers: {
            numbers: "variablefx_number_shalimar_numbers",
            numberLines: "variablefx_number_shalimar_number_lines",
            darkening: "variablefx_number_shalimar_darkening",
            lighting: "variablefx_number_shalimar_lighting",
          },
        };
      default:
        return null;
    }
  }
  static getBakedColorDesign(e) {
    let t = this.digit;
    return e !== "freeze_style"
      ? null
      : {
          design: e,
          digitHeight: 21,
          digitSpacing: -4,
          iconContentYOffsetPx: 0,
          iconOverlapPx: -1,
          digits: [
            t("0", 0, 16),
            t("1", 17, 13),
            t("2", 31, 16),
            t("3", 48, 16),
            t("4", 65, 16),
            t("5", 82, 16),
            t("6", 99, 16),
            t("7", 116, 16),
            t("8", 133, 16),
            t("9", 150, 16),
            t("-", 167, 16),
          ],
          colorRows: { RED: 0, GREEN: 22, BLUE: 44, YELLOW: 66, WHITE: 88 },
        };
  }
  static digit(e, t, r) {
    return { sourceX: t, value: e, width: r };
  }
};
