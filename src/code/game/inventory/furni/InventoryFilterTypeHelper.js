var InventoryFilterTypeHelper = class InventoryFilterTypeHelper {
  static {
    __name(this, "InventoryFilterTypeHelper");
  }
  static MAIN_ALL = "all";
  static MAIN_FLOOR_ITEMS = "floor_items";
  static MAIN_WALL_ITEMS = "wall_items";
  static MAIN_ROOM_LAYOUT = "room_layout";
  static MAIN_FURNI_TYPE = "furni_type";
  static MAIN_CLOTHING_TYPE = "clothing_type";
  static MAIN_DESIGN = "design";
  static MAIN_ENVIRONMENT = "environment";
  static MAIN_OTHERS = "others";
  static OTHER_FILTER_OPTIONS = [
    ["sellable", "Sellable"],
    ["not_sellable", "Not sellable"],
    ["recyclable", "Recyclable"],
    ["not_recyclable", "Not recyclable"],
    ["tradable", "Tradable"],
    ["not_tradable", "Not tradable"],
    ["collectibles", "Collectibles"],
    ["not_collectibles", "Not collectibles"],
    ["ltd", "Limited editions"],
    ["not_ltd", "Not limited editions"],
    ["clothes", "Clothing"],
    ["not_clothes", "Not clothing"],
  ];
  static getAttributeValue(e, t) {
    let r = e.furniData;
    if (r == null || e.isWallItem) return "";
    switch (t) {
      case InventoryFilterTypeHelper.MAIN_FURNI_TYPE:
        return InventoryFilterTypeHelper.isClothes(e) ? "" : r.furniDataCategory;
      case InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE:
        return InventoryFilterTypeHelper.isClothes(e) ? r.furniDataCategory : "";
      case InventoryFilterTypeHelper.MAIN_DESIGN:
        return r.furniLine;
      case InventoryFilterTypeHelper.MAIN_ENVIRONMENT:
        return r.environment ?? "";
      default:
        return "";
    }
  }
  static isAttributeFilter(e) {
    return (
      e === InventoryFilterTypeHelper.MAIN_FURNI_TYPE ||
      e === InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE ||
      e === InventoryFilterTypeHelper.MAIN_DESIGN ||
      e === InventoryFilterTypeHelper.MAIN_ENVIRONMENT
    );
  }
  static matchesOtherFilter(e, t) {
    let r = e.peek();
    if (r == null) return false;
    let a = t.startsWith("not_") ? t.slice(4) : t;
    switch (a) {
      case "sellable":
        return r.sellable === (t === a);
      case "tradable":
        return r.tradeable === (t === a);
      case "recyclable":
        return r.recyclable === (t === a);
      case "collectibles":
        return e.isNft() === (t === a);
      case "ltd":
        return InventoryFilterTypeHelper.isLtd(e) === (t === a);
      case "clothes":
        return InventoryFilterTypeHelper.isClothes(e) === (t === a);
      default:
        return true;
    }
  }
  static FILTER_TYPE_ANY = "any";
  static TYPE_SITTABLE = "sittable";
  static TYPE_LAYABLE = "layable";
  static TYPE_TILES_OR_RUGS = "tiles_or_rugs";
  static TYPE_LTD = "ltd";
  static TYPE_WIRED = "wired";
  static TYPE_CREDIT_FURNI = "credit_furni";
  static TYPE_CLOTHES = "clothes";
  static TYPE_PET_FOOD = "pet_food";
  static TYPE_COLLECTIBLES = "collectibles";
  static TYPE_TRADABLE = "tradable";
  static TYPE_NON_TRADABLE = "non_tradable";
  static TYPE_RECYCLABLE = "recyclable";
  static TYPE_WINDOWS = "windows";
  static TYPE_DIMMERS = "dimmers";
  static TYPE_STICKIES = "stickies";
  static TYPE_PAINTINGS = "paintings";
  static TYPE_FLOORS = "floors";
  static TYPE_WALLPAPERS = "wallpapers";
  static TYPE_LANDSCAPE = "landscape";
  static isRoomLayout(e) {
    return InventoryFilterTypeHelper.hasCategory(
      e,
      FurniCategory.WALL_PAPER,
      FurniCategory.FLOOR,
      FurniCategory.LANDSCAPE,
    );
  }
  static isWallpaper(e) {
    return InventoryFilterTypeHelper.hasCategory(e, FurniCategory.WALL_PAPER);
  }
  static isFloor(e) {
    return InventoryFilterTypeHelper.hasCategory(e, FurniCategory.FLOOR);
  }
  static isLandscape(e) {
    return InventoryFilterTypeHelper.hasCategory(e, FurniCategory.LANDSCAPE);
  }
  static isSittable(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t != null && t.canSitOn;
  }
  static isLayable(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t != null && t.canLayOn;
  }
  static isTilesOrRugs(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t == null || t.className.startsWith("tile_walkmagic") || t.className === "hole" || !t.canPutStuffOn
      ? false
      : t.furniDataCategory === "rug" || t.furniDataCategory === "floor" || t.className.startsWith("carpet")
        ? true
        : !(t.height > 0.2 || !t.canStandOn || t.tileSizeX <= 1 || t.tileSizeY <= 1);
  }
  static isLtd(e) {
    let t = InventoryFilterTypeHelper.getFurnitureItem(e);
    return t != null && t.stuffData?.uniqueSerialNumber > 0;
  }
  static isWired(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t == null ? false : t.className.startsWith("wf_") || t.furniDataCategory.startsWith("wired_");
  }
  static isCreditFurni(e) {
    return (
      InventoryFilterTypeHelper.hasCategory(e, FurniCategory.CREDIT_FURNI) ||
      InventoryFilterTypeHelper.getClassName(e).startsWith("CF_")
    );
  }
  static isClothes(e) {
    return InventoryFilterTypeHelper.hasCategory(e, FurniCategory.FIGURE_PURCHASABLE_SET);
  }
  static isPetFood(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t == null ? false : t.className.startsWith("petfood") || t.furniLine === "pet_food";
  }
  static isCollectible(e) {
    return e != null && e.isNft();
  }
  static isTradable(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t != null && t.tradeable;
  }
  static isNonTradable(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t != null && !t.tradeable;
  }
  static isRecyclable(e) {
    let t = InventoryFilterTypeHelper.getFurnitureItem(e);
    return t != null && t.recyclable;
  }
  static isWindow(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t == null
      ? false
      : t.className.startsWith("window_") || t.furniLine === "windows" || t.furniDataCategory === "window";
  }
  static isDimmer(e) {
    let t = InventoryFilterTypeHelper.getFurnitureData(e);
    return t == null
      ? false
      : t.className.startsWith("dimmer_") || t.furniDataCategory === "dimmer" || t.furniLine === "dimmers";
  }
  static isStickie(e) {
    return InventoryFilterTypeHelper.hasCategory(e, FurniCategory.POST_IT);
  }
  static isPainting(e) {
    return InventoryFilterTypeHelper.getClassName(e).startsWith("diamond_painting");
  }
  static getFurnitureData(e) {
    return e?.furniData ?? null;
  }
  static getClassName(e) {
    return e?.className ?? "";
  }
  static getFurnitureItem(e) {
    return e?.peek() ?? null;
  }
  static hasCategory(e, ...t) {
    return e == null ? false : t.includes(e.category);
  }
};
