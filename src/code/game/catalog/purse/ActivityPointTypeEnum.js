var ActivityPointTypeEnum = class ActivityPointTypeEnum {
  static {
    __name(this, "ActivityPointTypeEnum");
  }
  static CREDITS = 7;
  static DUCKET = 0;
  static EMERALD = 1001;
  static DIAMONDS = 5;
  static NO_OP_1 = 1;
  static NO_OP_2 = 2;
  static NO_OP_4 = 4;
  static SEASONAL_1 = 101;
  static SEASONAL_2 = 102;
  static SEASONAL_3 = 103;
  static SEASONAL_4 = 104;
  static SEASONAL_5 = 105;
  static SILVER = 1e3;
  static TREASURE = 3;
  static SEASONAL_CURRENCY_ICONS = ActivityPointTypeEnum.createSeasonalCurrencyIconMap();
  static createSeasonalCurrencyIconMap() {
    let habboMap = new HabboMap();
    habboMap.add("snowflakes", [88, 27]);
    habboMap.add("horseshoes", [31, 30]);
    habboMap.add("nuts", [39, 38]);
    habboMap.add("stars", [45, 44]);
    habboMap.add("clouds", [46, 47]);
    habboMap.add("plain_pumpkins", [49, 50]);
    habboMap.add("seashells", [55, 55]);
    habboMap.add("flowers", [59, 58]);
    habboMap.add("candy", [61, 60]);
    habboMap.add("popsicles", [63, 62]);
    habboMap.add("golden_fishes", [65, 64]);
    habboMap.add("balloons", [67, 66]);
    habboMap.add("pumpkins", [69, 68]);
    habboMap.add("easter_eggs", [73, 72]);
    habboMap.add("truffles", [75, 74]);
    habboMap.add("blue_balloons", [77, 76]);
    habboMap.add("mushrooms", [79, 78]);
    habboMap.add("acorn", [81, 80]);
    habboMap.add("coconuts", [83, 82]);
    habboMap.add("cards", [85, 84]);
    habboMap.add("letter", [87, 86]);
    return habboMap;
  }
  static values() {
    return [
      ActivityPointTypeEnum.DUCKET,
      ActivityPointTypeEnum.SEASONAL_1,
      ActivityPointTypeEnum.SEASONAL_2,
      ActivityPointTypeEnum.SEASONAL_3,
      ActivityPointTypeEnum.SEASONAL_4,
      ActivityPointTypeEnum.SEASONAL_5,
      ActivityPointTypeEnum.NO_OP_1,
      ActivityPointTypeEnum.NO_OP_2,
      ActivityPointTypeEnum.NO_OP_4,
    ];
  }
  static getIconStyleFor(activityPointType, configuration, big, combo = false) {
    if (activityPointType === -1 || activityPointType === ActivityPointTypeEnum.CREDITS) return big ? 34 : 35;
    if (activityPointType === ActivityPointTypeEnum.DUCKET) return big ? 32 : 33;
    if (activityPointType === ActivityPointTypeEnum.TREASURE) return big ? 36 : 37;
    if (activityPointType === ActivityPointTypeEnum.DIAMONDS)
      return configuration?.getBoolean("diamonds.enabled") ? (big ? 41 : 42) : big ? 53 : 54;
    if (activityPointType === ActivityPointTypeEnum.SILVER) return big ? 56 : 57;
    if (activityPointType === ActivityPointTypeEnum.EMERALD) return big ? 70 : 71;
    if (ActivityPointTypeEnum.isSeasonal(activityPointType)) {
      let property = configuration?.getProperty(`seasonalcurrency.id.${activityPointType}`) ?? "";
      if (ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.hasKey(property)) {
        let value = ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.getValue(property) ?? [0, 0];
        return big ? value[1] : value[0];
      }
    }
    let propertyKey = `currencyiconstyle.${big ? "big" : "small"}.${activityPointType}${combo ? ".combo" : ""}`;
    return configuration?.getInteger(propertyKey, 0) ?? 0;
  }
  static isVisible(activityPointType) {
    return (
      [ActivityPointTypeEnum.NO_OP_1, ActivityPointTypeEnum.NO_OP_2, ActivityPointTypeEnum.NO_OP_4].indexOf(
        activityPointType,
      ) === 1
    );
  }
  static isSeasonal(activityPointType) {
    return (
      activityPointType >= ActivityPointTypeEnum.SEASONAL_1 && activityPointType <= ActivityPointTypeEnum.SEASONAL_5
    );
  }
};
