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
    let furniData = e.furniData;
    if (furniData == null || e.isWallItem) return "";
    switch (t) {
      case InventoryFilterTypeHelper.MAIN_FURNI_TYPE:
        return InventoryFilterTypeHelper.isClothes(e) ? "" : furniData.furniDataCategory;
      case InventoryFilterTypeHelper.MAIN_CLOTHING_TYPE:
        return InventoryFilterTypeHelper.isClothes(e) ? furniData.furniDataCategory : "";
      case InventoryFilterTypeHelper.MAIN_DESIGN:
        return furniData.furniLine;
      case InventoryFilterTypeHelper.MAIN_ENVIRONMENT:
        return furniData.environment ?? "";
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
  static isRoomLayout(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(
      groupItem,
      FurniCategory.WALL_PAPER,
      FurniCategory.FLOOR,
      FurniCategory.LANDSCAPE,
    );
  }
  static isWallpaper(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.WALL_PAPER);
  }
  static isFloor(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.FLOOR);
  }
  static isLandscape(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.LANDSCAPE);
  }
  static isSittable(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData != null && furnitureData.canSitOn;
  }
  static isLayable(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData != null && furnitureData.canLayOn;
  }
  static isTilesOrRugs(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData == null ||
      furnitureData.className.startsWith("tile_walkmagic") ||
      furnitureData.className === "hole" ||
      !furnitureData.canPutStuffOn
      ? false
      : furnitureData.furniDataCategory === "rug" ||
          furnitureData.furniDataCategory === "floor" ||
          furnitureData.className.startsWith("carpet")
        ? true
        : !(
            furnitureData.height > 0.2 ||
            !furnitureData.canStandOn ||
            furnitureData.tileSizeX <= 1 ||
            furnitureData.tileSizeY <= 1
          );
  }
  static isLtd(groupItem) {
    let furnitureItem = InventoryFilterTypeHelper.getFurnitureItem(groupItem);
    return furnitureItem != null && furnitureItem.stuffData?.uniqueSerialNumber > 0;
  }
  static isWired(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData == null
      ? false
      : furnitureData.className.startsWith("wf_") || furnitureData.furniDataCategory.startsWith("wired_");
  }
  static isCreditFurni(groupItem) {
    return (
      InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.CREDIT_FURNI) ||
      InventoryFilterTypeHelper.getClassName(groupItem).startsWith("CF_")
    );
  }
  static isClothes(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.FIGURE_PURCHASABLE_SET);
  }
  static isPetFood(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData == null
      ? false
      : furnitureData.className.startsWith("petfood") || furnitureData.furniLine === "pet_food";
  }
  static isCollectible(groupItem) {
    return groupItem != null && groupItem.isNft();
  }
  static isTradable(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData != null && furnitureData.tradeable;
  }
  static isNonTradable(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData != null && !furnitureData.tradeable;
  }
  static isRecyclable(groupItem) {
    let furnitureItem = InventoryFilterTypeHelper.getFurnitureItem(groupItem);
    return furnitureItem != null && furnitureItem.recyclable;
  }
  static isWindow(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData == null
      ? false
      : furnitureData.className.startsWith("window_") ||
          furnitureData.furniLine === "windows" ||
          furnitureData.furniDataCategory === "window";
  }
  static isDimmer(groupItem) {
    let furnitureData = InventoryFilterTypeHelper.getFurnitureData(groupItem);
    return furnitureData == null
      ? false
      : furnitureData.className.startsWith("dimmer_") ||
          furnitureData.furniDataCategory === "dimmer" ||
          furnitureData.furniLine === "dimmers";
  }
  static isStickie(groupItem) {
    return InventoryFilterTypeHelper.hasCategory(groupItem, FurniCategory.POST_IT);
  }
  static isPainting(groupItem) {
    return InventoryFilterTypeHelper.getClassName(groupItem).startsWith("diamond_painting");
  }
  static getFurnitureData(groupItem) {
    return groupItem?.furniData ?? null;
  }
  static getClassName(groupItem) {
    return groupItem?.className ?? "";
  }
  static getFurnitureItem(groupItem) {
    return groupItem?.peek() ?? null;
  }
  static hasCategory(groupItem, ...t) {
    return groupItem == null ? false : t.includes(groupItem.category);
  }
};
