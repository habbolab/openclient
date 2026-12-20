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
  static getIconStyleFor(e, t, r, a = false) {
    if (e === -1 || e === ActivityPointTypeEnum.CREDITS) return r ? 34 : 35;
    if (e === ActivityPointTypeEnum.DUCKET) return r ? 32 : 33;
    if (e === ActivityPointTypeEnum.TREASURE) return r ? 36 : 37;
    if (e === ActivityPointTypeEnum.DIAMONDS) return t?.getBoolean("diamonds.enabled") ? (r ? 41 : 42) : r ? 53 : 54;
    if (e === ActivityPointTypeEnum.SILVER) return r ? 56 : 57;
    if (e === ActivityPointTypeEnum.EMERALD) return r ? 70 : 71;
    if (ActivityPointTypeEnum.isSeasonal(e)) {
      let property = t?.getProperty(`seasonalcurrency.id.${e}`) ?? "";
      if (ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.hasKey(property)) {
        let value = ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.getValue(property) ?? [0, 0];
        return r ? value[1] : value[0];
      }
    }
    let s = `currencyiconstyle.${r ? "big" : "small"}.${e}${a ? ".combo" : ""}`;
    return t?.getInteger(s, 0) ?? 0;
  }
  static isVisible(e) {
    return (
      [ActivityPointTypeEnum.NO_OP_1, ActivityPointTypeEnum.NO_OP_2, ActivityPointTypeEnum.NO_OP_4].indexOf(e) === 1
    );
  }
  static isSeasonal(e) {
    return e >= ActivityPointTypeEnum.SEASONAL_1 && e <= ActivityPointTypeEnum.SEASONAL_5;
  }
};
