var TradeRequirementWrapper = class {
  constructor(requirements) {
    this._requirements = requirements;
    if (this._requirements.rules?.youGiveRule != null) {
      this._wallItemTypeIds = new Set();
      this._floorItemTypeIds = new Set();
      this._legacyPosterIds = new Set();
      for (let rule of this._requirements.rules.youGiveRule)
        for (let node of rule.nodes ?? [])
          if (node.type === TradeRequirementNode.TYPE_COIN) {
            this._canOfferCreditFurni = true;
          } else {
            if (node.type === TradeRequirementNode.TYPE_FURNI && node.itemType != null) {
              if (node.itemType.isWallItem) {
                if (node.itemType.legacyPosterId.length > 0) {
                  this._legacyPosterIds.add(node.itemType.legacyPosterId);
                }
                this._wallItemTypeIds.add(node.itemType.typeId);
              } else {
                this._floorItemTypeIds.add(node.itemType.typeId);
              }
            }
          }
    }
  }
  static {
    __name(this, "TradeRequirementWrapper");
  }
  _canOfferCreditFurni = false;
  _wallItemTypeIds = null;
  _floorItemTypeIds = null;
  _legacyPosterIds = null;
  get type() {
    return this._requirements.type;
  }
  get requirements() {
    return this._requirements;
  }
  canOfferCreditFurni() {
    return this._canOfferCreditFurni;
  }
  canOfferNormalFurni(groupItem) {
    if (this._wallItemTypeIds == null || this._floorItemTypeIds == null || this._legacyPosterIds == null) return false;
    let furniItem = groupItem.peek();
    return furniItem == null
      ? false
      : furniItem.isWallItem
        ? furniItem.category === FurniCategory.POSTER &&
          !this._legacyPosterIds.has(furniItem.stuffData.getLegacyString())
          ? false
          : this._wallItemTypeIds.has(furniItem.type)
        : this._floorItemTypeIds.has(furniItem.type);
  }
};
