var VariableFxPreviewStyleDefinitions = class {
  static {
    __name(this, "VariableFxPreviewStyleDefinitions");
  }
  static HEALTH_POINTS_CATEGORY_ID = 0;
  static PROGRESS_BAR_CATEGORY_ID = 1;
  static LEVELLING_PROGRESS_CATEGORY_ID = 2;
  static STATUS_BAR_CATEGORY_ID = 3;
  static BOSS_BAR_CATEGORY_ID = 4;
  static NUMBER_DISPLAY_CATEGORY_ID = 5;
  static _definitions = null;
  static _serverStyleNames = null;
  static get DEFINITIONS() {
    this.initialize();
    return this._definitions;
  }
  static getByServerStyle(serverStyle) {
    this.initialize();
    for (let definition of this._definitions) if (definition.serverStyle === serverStyle) return definition;
    return null;
  }
  static getByCategoryAndStyleId(categoryId, variableFxStyleId) {
    this.initialize();
    for (let definition of this._definitions)
      if (definition.categoryId === categoryId && definition.variableFxStyleId === variableFxStyleId) return definition;
    return null;
  }
  static getByCategoryId(categoryId) {
    let matches = [];
    this.initialize();
    for (let definition of this._definitions)
      if (definition.categoryId === categoryId) {
        matches.push(definition);
      }
    return matches;
  }
  static getImplementedServerStyles() {
    this.initialize();
    return this._serverStyleNames.concat();
  }
  static initialize() {
    if (this._definitions == null) {
      this._definitions = [
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.CLASSIC_PROGRESS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
          this.PROGRESS_BAR_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.CLASSIC_PROGRESS,
          VariableFxWidth.MEDIUM,
          "CLASSIC_BAR",
          0,
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.BLOCK_PROGRESS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
          this.PROGRESS_BAR_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.BLOCK_PROGRESS,
          VariableFxWidth.MEDIUM,
          "BLOCK_BAR",
          1,
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.STRIPED_PROGRESS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
          this.PROGRESS_BAR_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.STRIPED_PROGRESS,
          VariableFxWidth.MEDIUM,
          "STRIPED_BAR",
          2,
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.ARROW_PROGRESS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
          this.PROGRESS_BAR_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.ARROW_PROGRESS,
          VariableFxWidth.MEDIUM,
          "ARROW_BAR",
          3,
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.CLASSIC_MINI_PROGRESS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_PROGRESS_BAR,
          this.PROGRESS_BAR_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.CLASSIC_MINI_PROGRESS,
          VariableFxWidth.MEDIUM,
          "CLASSIC_MINI_BAR",
          4,
        ),
        this.definition(
          this.dynamicRedToGreenColors(),
          [VariableFxRendererType.HEALTH_PROGRESS],
          this.smallToLargeWidths(),
          VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
          this.HEALTH_POINTS_CATEGORY_ID,
          VariableFxColorType.DYNAMIC_RED_TO_GREEN,
          VariableFxRendererType.HEALTH_PROGRESS,
          VariableFxWidth.MEDIUM,
          "HEALTH_BAR",
          0,
          this.extra("icon", "misc_heart"),
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.MASKED_HEART_FILL],
          [VariableFxWidth.NOT_APPLICABLE],
          VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
          this.HEALTH_POINTS_CATEGORY_ID,
          VariableFxColorType.RED,
          VariableFxRendererType.MASKED_HEART_FILL,
          VariableFxWidth.NOT_APPLICABLE,
          "SINGLE_HEART",
          3,
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.STACKED_HEALTH_POINTS],
          [VariableFxWidth.MEDIUM, VariableFxWidth.LARGE],
          VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
          this.HEALTH_POINTS_CATEGORY_ID,
          VariableFxColorType.RED,
          VariableFxRendererType.STACKED_HEALTH_POINTS,
          VariableFxWidth.MEDIUM,
          "STACKED",
          1,
        ),
        this.definition(
          [VariableFxColorType.NOT_APPLICABLE],
          [VariableFxRendererType.THERMOMETER_HEALTH_POINTS],
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_HEALTH_POINTS,
          this.HEALTH_POINTS_CATEGORY_ID,
          VariableFxColorType.NOT_APPLICABLE,
          VariableFxRendererType.THERMOMETER_HEALTH_POINTS,
          VariableFxWidth.MEDIUM,
          "THERMOMETER",
          2,
        ),
        this.definition(
          this.levellingColors(),
          [VariableFxRendererType.LEVEL_WITH_PROGRESS],
          this.smallToLargeWidths(),
          VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
          this.LEVELLING_PROGRESS_CATEGORY_ID,
          VariableFxColorType.DYNAMIC_LEVELLING,
          VariableFxRendererType.LEVEL_WITH_PROGRESS,
          VariableFxWidth.MEDIUM,
          "LEVEL_AND_BAR",
          0,
          this.extra("sub_renderer", "2"),
          this.levelStatusExtra(),
        ),
        this.definition(
          this.levellingColors(),
          [VariableFxRendererType.LEVEL_WITH_BAR_AND_NUMERICAL_PROGRESS],
          this.sToXlWidths(),
          VariableFxIdResolver.CATEGORY_LEVELLING_PROGRESS,
          this.LEVELLING_PROGRESS_CATEGORY_ID,
          VariableFxColorType.DYNAMIC_LEVELLING,
          VariableFxRendererType.LEVEL_WITH_BAR_AND_NUMERICAL_PROGRESS,
          VariableFxWidth.MEDIUM,
          "LEVEL_DETAILS",
          1,
          this.extra("sub_renderer", "1"),
          this.levelStatusExtra(),
        ),
        this.definition(
          [VariableFxColorType.RED],
          [VariableFxRendererType.BOSS_HEALTH_BAR],
          this.lToXxlWidths(),
          VariableFxIdResolver.CATEGORY_BOSS_BAR,
          this.BOSS_BAR_CATEGORY_ID,
          VariableFxColorType.RED,
          VariableFxRendererType.BOSS_HEALTH_BAR,
          VariableFxWidth.EXTRA_LARGE,
          "BOSS_HEALTH_AND_SKULL",
          0,
          this.extra("icon", "misc_skull", "icon_alignment", "double"),
        ),
        this.definition(
          this.allAndRedToGreenColors(),
          [VariableFxRendererType.BOSS_HEALTH_BAR],
          this.lToXxlWidths(),
          VariableFxIdResolver.CATEGORY_BOSS_BAR,
          this.BOSS_BAR_CATEGORY_ID,
          VariableFxColorType.RED,
          VariableFxRendererType.BOSS_HEALTH_BAR,
          VariableFxWidth.EXTRA_LARGE,
          "BOSS_HEALTH",
          1,
        ),
        this.definition(
          [VariableFxColorType.NOT_APPLICABLE],
          [VariableFxRendererType.BOSS_HEALTH_BAR],
          this.lToXxlWidths(),
          VariableFxIdResolver.CATEGORY_BOSS_BAR,
          this.BOSS_BAR_CATEGORY_ID,
          VariableFxColorType.NOT_APPLICABLE,
          VariableFxRendererType.BOSS_HEALTH_BAR,
          VariableFxWidth.EXTRA_LARGE,
          "BOSS_XMAS26_SNOWMAN",
          2,
          this.snowmanBossExtra(),
        ),
        this.definition(
          this.numberTeamColors(),
          [VariableFxRendererType.NUMBER_BAKED_COLORS],
          [VariableFxWidth.NOT_APPLICABLE],
          VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
          this.NUMBER_DISPLAY_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.NUMBER_BAKED_COLORS,
          VariableFxWidth.NOT_APPLICABLE,
          "NUMBER_FREEZE",
          0,
          this.extra("design", "freeze_style"),
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.NUMBER_RECOLORABLE],
          [VariableFxWidth.NOT_APPLICABLE],
          VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
          this.NUMBER_DISPLAY_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.NUMBER_RECOLORABLE,
          VariableFxWidth.NOT_APPLICABLE,
          "NUMBER_SHALIMAR",
          1,
          this.extra("design", "shalimar"),
        ),
        this.definition(
          this.allAndTeamColors(),
          [VariableFxRendererType.NUMBER_RECOLORABLE],
          [VariableFxWidth.NOT_APPLICABLE],
          VariableFxIdResolver.CATEGORY_NUMBER_DISPLAY,
          this.NUMBER_DISPLAY_CATEGORY_ID,
          VariableFxColorType.GREEN,
          VariableFxRendererType.NUMBER_RECOLORABLE,
          VariableFxWidth.NOT_APPLICABLE,
          "NUMBER_BLOCKY",
          2,
          this.extra("design", "blocky"),
        ),
        this.statusDefinition("STATUS_ENERGY", 0, "energy", "#ffd83d"),
        this.statusDefinition("STATUS_SHIELD", 1, "shield", "#4aa9f6"),
        this.statusDefinition("STATUS_MAGIC", 2, "magic", "#8751d1"),
        this.statusDefinition("STATUS_FOOD", 3, "food", "#ff9f24"),
        this.statusDefinition("STATUS_STAMINA", 4, "stamina", "#86d213"),
        this.statusDefinition("STATUS_POISON", 5, "poison", "#8ddc35"),
        this.statusDefinition("STATUS_MANA", 6, "mana", "#268fff"),
        this.statusDefinition("STATUS_HEALTH", 7, "health", "#7dce35"),
        this.statusDefinition("STATUS_GOLD", 8, "gold", "#ffc83d", true),
        this.statusDefinition("STATUS_GEMS", 9, "gems", "#416bdd", true),
        this.statusDefinition("STATUS_HONOR", 10, "honor", "#fac384"),
        this.statusDefinition("STATUS_REPUTATION", 11, "reputation", "#ffd83d"),
        this.statusDefinition("STATUS_COOLDOWN", 12, "cooldown", "#b8c3cc"),
        this.statusDefinition("STATUS_TIME_LEFT", 13, "timeleft", "#74b9e8"),
        this.statusDefinition("STATUS_BURNING", 14, "burning", "#ff5a1f"),
        this.statusDefinition("STATUS_FREEZING", 15, "freezing", "#82cfff"),
        this.definition(
          this.dynamicRedToGreenColors(),
          this.statusRenderers(),
          this.xsToXlWidths(),
          VariableFxIdResolver.CATEGORY_STATUS_BAR,
          this.STATUS_BAR_CATEGORY_ID,
          VariableFxColorType.DYNAMIC_RED_TO_GREEN,
          VariableFxRendererType.BLOCK_PROGRESS,
          VariableFxWidth.MEDIUM,
          "STATUS_BATTERY",
          16,
          this.extra("icon", "battery"),
        ),
        this.statusDefinition("STATUS_REPAIRING", 17, "repairing", "#c9c5b8", true),
        this.statusDefinition("STATUS_STEALTH", 18, "stealth", "#6254a8"),
        this.statusDefinition("STATUS_UPGRADING", 19, "upgrading", "#6bdc34"),
        this.statusDefinition("STATUS_STAR_POWER", 20, "star_power", "#ffd900", true),
        this.statusDefinition("STATUS_WATER", 21, "droplet", "#4aabf5"),
        this.statusDefinition("STATUS_XMAS26_TREE", 22, "xmas26.tree", "#368349"),
        this.statusDefinition("STATUS_XMAS26_SNOWBALL", 23, "xmas26.snowball", "#acdafa"),
      ];
      this._serverStyleNames = [];
      for (let definition of this._definitions) this._serverStyleNames.push(definition.serverStyle);
    }
  }
  static definition(
    allowedColors,
    allowedRenderers,
    allowedWidths,
    category,
    categoryId,
    defaultColor,
    defaultRenderer,
    defaultWidth,
    serverStyle,
    variableFxStyleId,
    defaultConfigExtra = null,
    defaultStatusExtra = null,
  ) {
    return new VariableFxPreviewStyleDefinition(
      allowedColors,
      allowedRenderers,
      allowedWidths,
      category,
      categoryId,
      defaultColor,
      defaultRenderer,
      defaultWidth,
      serverStyle,
      variableFxStyleId,
      defaultConfigExtra,
      defaultStatusExtra,
    );
  }
  static statusDefinition(serverStyle, variableFxStyleId, icon, color, metallic = false) {
    return this.definition(
      [VariableFxColorType.NOT_APPLICABLE],
      this.statusRenderers(),
      this.xsToXlWidths(),
      VariableFxIdResolver.CATEGORY_STATUS_BAR,
      this.STATUS_BAR_CATEGORY_ID,
      VariableFxColorType.NOT_APPLICABLE,
      VariableFxRendererType.BLOCK_PROGRESS,
      VariableFxWidth.MEDIUM,
      serverStyle,
      variableFxStyleId,
      this.extra("icon", icon, "color", color, "metallic", String(metallic)),
    );
  }
  static normalColors() {
    return [
      VariableFxColorType.GREEN,
      VariableFxColorType.LIME_GREEN,
      VariableFxColorType.YELLOW,
      VariableFxColorType.ORANGE,
      VariableFxColorType.RED,
      VariableFxColorType.CYAN,
      VariableFxColorType.BLUE,
      VariableFxColorType.PURPLE,
      VariableFxColorType.PINK,
      VariableFxColorType.BROWN,
      VariableFxColorType.BEIGE,
      VariableFxColorType.TEAL,
      VariableFxColorType.INDIGO,
      VariableFxColorType.MAGENTA,
      VariableFxColorType.LIGHT_BLUE,
      VariableFxColorType.FIRE_ORANGE,
      VariableFxColorType.DARK_GREEN,
      VariableFxColorType.DARK_BLUE,
      VariableFxColorType.WHITE,
      VariableFxColorType.BRONZE,
      VariableFxColorType.SILVER,
      VariableFxColorType.GOLD,
      VariableFxColorType.DIAMOND,
      VariableFxColorType.EMERALD,
    ];
  }
  static allAndTeamColors() {
    let colors = this.normalColors();
    colors.push(VariableFxColorType.DYNAMIC_TEAM_COLOR);
    return colors;
  }
  static allAndRedToGreenColors() {
    let colors = this.normalColors();
    colors.push(VariableFxColorType.DYNAMIC_RED_TO_GREEN);
    colors.push(VariableFxColorType.DYNAMIC_TEAM_COLOR);
    return colors;
  }
  static levellingColors() {
    let colors = this.normalColors();
    colors.push(VariableFxColorType.DYNAMIC_LEVELLING);
    colors.push(VariableFxColorType.DYNAMIC_TEAM_COLOR);
    return colors;
  }
  static dynamicRedToGreenColors() {
    return [VariableFxColorType.DYNAMIC_RED_TO_GREEN];
  }
  static numberTeamColors() {
    return [
      VariableFxColorType.RED,
      VariableFxColorType.GREEN,
      VariableFxColorType.BLUE,
      VariableFxColorType.YELLOW,
      VariableFxColorType.WHITE,
      VariableFxColorType.DYNAMIC_TEAM_COLOR,
    ];
  }
  static smallToLargeWidths() {
    return [VariableFxWidth.SMALL, VariableFxWidth.MEDIUM, VariableFxWidth.LARGE];
  }
  static sToXlWidths() {
    return [VariableFxWidth.SMALL, VariableFxWidth.MEDIUM, VariableFxWidth.LARGE, VariableFxWidth.EXTRA_LARGE];
  }
  static xsToXlWidths() {
    return [
      VariableFxWidth.EXTRA_SMALL,
      VariableFxWidth.SMALL,
      VariableFxWidth.MEDIUM,
      VariableFxWidth.LARGE,
      VariableFxWidth.EXTRA_LARGE,
    ];
  }
  static lToXxlWidths() {
    return [VariableFxWidth.LARGE, VariableFxWidth.EXTRA_LARGE, VariableFxWidth.BIG_MAHOOSIVE_CHONKY];
  }
  static statusRenderers() {
    return [
      VariableFxRendererType.BLOCK_PROGRESS,
      VariableFxRendererType.STRIPED_PROGRESS,
      VariableFxRendererType.ARROW_PROGRESS,
    ];
  }
  static snowmanBossExtra() {
    let bossExtra = this.extra("icon", "xmas26.snowman", "icon_alignment", "double", "color", "#3C5B92");
    bossExtra.add("metallic", "true");
    return bossExtra;
  }
  static levelStatusExtra() {
    return this.extra("current_level", "1", "is_maxed", "false", "max_level", "25");
  }
  static extra(firstKey, firstValue, secondKey = null, secondValue = null, thirdKey = null, thirdValue = null) {
    let habboMap = new HabboMap();
    habboMap.add(firstKey, firstValue);
    if (secondKey != null) {
      habboMap.add(secondKey, secondValue);
    }
    if (thirdKey != null) {
      habboMap.add(thirdKey, thirdValue);
    }
    return habboMap;
  }
};
