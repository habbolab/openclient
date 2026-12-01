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
    let e = new HabboMap();
    e.add("snowflakes", [88, 27]);
    e.add("horseshoes", [31, 30]);
    e.add("nuts", [39, 38]);
    e.add("stars", [45, 44]);
    e.add("clouds", [46, 47]);
    e.add("plain_pumpkins", [49, 50]);
    e.add("seashells", [55, 55]);
    e.add("flowers", [59, 58]);
    e.add("candy", [61, 60]);
    e.add("popsicles", [63, 62]);
    e.add("golden_fishes", [65, 64]);
    e.add("balloons", [67, 66]);
    e.add("pumpkins", [69, 68]);
    e.add("easter_eggs", [73, 72]);
    e.add("truffles", [75, 74]);
    e.add("blue_balloons", [77, 76]);
    e.add("mushrooms", [79, 78]);
    e.add("acorn", [81, 80]);
    e.add("coconuts", [83, 82]);
    e.add("cards", [85, 84]);
    e.add("letter", [87, 86]);
    return e;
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
      let o = t?.getProperty(`seasonalcurrency.id.${e}`) ?? "";
      if (ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.hasKey(o)) {
        let d = ActivityPointTypeEnum.SEASONAL_CURRENCY_ICONS.getValue(o) ?? [0, 0];
        return r ? d[1] : d[0];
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
