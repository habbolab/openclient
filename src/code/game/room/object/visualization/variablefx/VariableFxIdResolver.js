var VariableFxIdResolver = class {
  static {
    __name(this, "VariableFxIdResolver");
  }
  static CATEGORY_HEALTH_POINTS = "health_points";
  static CATEGORY_PROGRESS_BAR = "progress_bar";
  static CATEGORY_LEVELLING_PROGRESS = "levelling_progress";
  static CATEGORY_STATUS_BAR = "status_bar";
  static CATEGORY_BOSS_BAR = "boss_bar";
  static CATEGORY_NUMBER_DISPLAY = "number_display";
  static CATEGORY_HEALTH_POINTS_ID = 0;
  static CATEGORY_PROGRESS_BAR_ID = 1;
  static CATEGORY_LEVELLING_PROGRESS_ID = 2;
  static CATEGORY_STATUS_BAR_ID = 3;
  static CATEGORY_BOSS_BAR_ID = 4;
  static CATEGORY_NUMBER_DISPLAY_ID = 5;
  static CATEGORY_IDS = [0, 1, 2, 3, 4, 5];
  static COLOR_IDS = [
    -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 100, 101, 102, 103, 104, 1e3, 1001, 1002,
  ];
  static WIDTH_IDS = [-1, 0, 1, 2, 3, 4, 100];
  static RENDERER_IDS = [0, 1, 2, 3, 4, 10, 11, 12, 13, 20, 21, 100, 101, 200, 201];
  static getCategoryIds() {
    return this.CATEGORY_IDS.concat();
  }
  static getColorIds() {
    return this.COLOR_IDS.concat();
  }
  static getWidthIds() {
    return this.WIDTH_IDS.concat();
  }
  static getRendererIds() {
    return this.RENDERER_IDS.concat();
  }
  static resolveCategoryById(categoryId) {
    switch (categoryId) {
      case this.CATEGORY_HEALTH_POINTS_ID:
        return this.CATEGORY_HEALTH_POINTS;
      case this.CATEGORY_PROGRESS_BAR_ID:
        return this.CATEGORY_PROGRESS_BAR;
      case this.CATEGORY_LEVELLING_PROGRESS_ID:
        return this.CATEGORY_LEVELLING_PROGRESS;
      case this.CATEGORY_STATUS_BAR_ID:
        return this.CATEGORY_STATUS_BAR;
      case this.CATEGORY_BOSS_BAR_ID:
        return this.CATEGORY_BOSS_BAR;
      case this.CATEGORY_NUMBER_DISPLAY_ID:
        return this.CATEGORY_NUMBER_DISPLAY;
      default:
        return null;
    }
  }
  static resolveCategoryId(category) {
    switch (category) {
      case this.CATEGORY_HEALTH_POINTS:
        return this.CATEGORY_HEALTH_POINTS_ID;
      case this.CATEGORY_PROGRESS_BAR:
        return this.CATEGORY_PROGRESS_BAR_ID;
      case this.CATEGORY_LEVELLING_PROGRESS:
        return this.CATEGORY_LEVELLING_PROGRESS_ID;
      case this.CATEGORY_STATUS_BAR:
        return this.CATEGORY_STATUS_BAR_ID;
      case this.CATEGORY_BOSS_BAR:
        return this.CATEGORY_BOSS_BAR_ID;
      case this.CATEGORY_NUMBER_DISPLAY:
        return this.CATEGORY_NUMBER_DISPLAY_ID;
      default:
        return -1;
    }
  }
  static resolveColorById(colorId) {
    switch (colorId) {
      case -1:
        return VariableFxColorType.NOT_APPLICABLE;
      case 1:
        return VariableFxColorType.GREEN;
      case 2:
        return VariableFxColorType.LIME_GREEN;
      case 3:
        return VariableFxColorType.YELLOW;
      case 4:
        return VariableFxColorType.ORANGE;
      case 5:
        return VariableFxColorType.RED;
      case 6:
        return VariableFxColorType.CYAN;
      case 7:
        return VariableFxColorType.BLUE;
      case 8:
        return VariableFxColorType.PURPLE;
      case 9:
        return VariableFxColorType.PINK;
      case 10:
        return VariableFxColorType.BROWN;
      case 11:
        return VariableFxColorType.BEIGE;
      case 12:
        return VariableFxColorType.TEAL;
      case 13:
        return VariableFxColorType.INDIGO;
      case 14:
        return VariableFxColorType.MAGENTA;
      case 15:
        return VariableFxColorType.LIGHT_BLUE;
      case 16:
        return VariableFxColorType.FIRE_ORANGE;
      case 17:
        return VariableFxColorType.DARK_GREEN;
      case 18:
        return VariableFxColorType.DARK_BLUE;
      case 19:
        return VariableFxColorType.WHITE;
      case 100:
        return VariableFxColorType.BRONZE;
      case 101:
        return VariableFxColorType.SILVER;
      case 102:
        return VariableFxColorType.GOLD;
      case 103:
        return VariableFxColorType.DIAMOND;
      case 104:
        return VariableFxColorType.EMERALD;
      case 1e3:
        return VariableFxColorType.DYNAMIC_RED_TO_GREEN;
      case 1001:
        return VariableFxColorType.DYNAMIC_LEVELLING;
      case 1002:
        return VariableFxColorType.DYNAMIC_TEAM_COLOR;
      default:
        return VariableFxColorType.NOT_APPLICABLE;
    }
  }
  static resolveColorId(colorType) {
    switch (colorType) {
      case VariableFxColorType.NOT_APPLICABLE:
        return -1;
      case VariableFxColorType.GREEN:
        return 1;
      case VariableFxColorType.LIME_GREEN:
        return 2;
      case VariableFxColorType.YELLOW:
        return 3;
      case VariableFxColorType.ORANGE:
        return 4;
      case VariableFxColorType.RED:
        return 5;
      case VariableFxColorType.CYAN:
        return 6;
      case VariableFxColorType.BLUE:
        return 7;
      case VariableFxColorType.PURPLE:
        return 8;
      case VariableFxColorType.PINK:
        return 9;
      case VariableFxColorType.BROWN:
        return 10;
      case VariableFxColorType.BEIGE:
        return 11;
      case VariableFxColorType.TEAL:
        return 12;
      case VariableFxColorType.INDIGO:
        return 13;
      case VariableFxColorType.MAGENTA:
        return 14;
      case VariableFxColorType.LIGHT_BLUE:
        return 15;
      case VariableFxColorType.FIRE_ORANGE:
        return 16;
      case VariableFxColorType.DARK_GREEN:
        return 17;
      case VariableFxColorType.DARK_BLUE:
        return 18;
      case VariableFxColorType.WHITE:
        return 19;
      case VariableFxColorType.BRONZE:
        return 100;
      case VariableFxColorType.SILVER:
        return 101;
      case VariableFxColorType.GOLD:
        return 102;
      case VariableFxColorType.DIAMOND:
        return 103;
      case VariableFxColorType.EMERALD:
        return 104;
      case VariableFxColorType.DYNAMIC_RED_TO_GREEN:
        return 1e3;
      case VariableFxColorType.DYNAMIC_LEVELLING:
        return 1001;
      case VariableFxColorType.DYNAMIC_TEAM_COLOR:
        return 1002;
      default:
        return -1;
    }
  }
  static resolveWidthById(widthId) {
    switch (widthId) {
      case -1:
        return VariableFxWidth.NOT_APPLICABLE;
      case 0:
        return VariableFxWidth.EXTRA_SMALL;
      case 1:
        return VariableFxWidth.SMALL;
      case 2:
        return VariableFxWidth.MEDIUM;
      case 3:
        return VariableFxWidth.LARGE;
      case 4:
        return VariableFxWidth.EXTRA_LARGE;
      case 100:
        return VariableFxWidth.BIG_MAHOOSIVE_CHONKY;
      default:
        return VariableFxWidth.MEDIUM;
    }
  }
  static resolveWidthId(width) {
    switch (width) {
      case VariableFxWidth.NOT_APPLICABLE:
        return -1;
      case VariableFxWidth.EXTRA_SMALL:
        return 0;
      case VariableFxWidth.SMALL:
        return 1;
      case VariableFxWidth.MEDIUM:
        return 2;
      case VariableFxWidth.LARGE:
        return 3;
      case VariableFxWidth.EXTRA_LARGE:
        return 4;
      case VariableFxWidth.BIG_MAHOOSIVE_CHONKY:
        return 100;
      default:
        return 2;
    }
  }
  static resolveRendererById(rendererId) {
    return VariableFxRendererType.resolveById(rendererId);
  }
  static resolveRendererId(renderer) {
    return VariableFxRendererType.resolveId(renderer);
  }
};
