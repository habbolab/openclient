var TradeRequirementWrapper = class {
  constructor(requirements) {
    this._requirements = requirements;
    if (this._requirements.rules?.youGiveRule != null) {
      this._wallItemTypeIds = new Set();
      this._floorItemTypeIds = new Set();
      this._legacyPosterIds = new Set();
      for (let t of this._requirements.rules.youGiveRule)
        for (let r of t.nodes ?? [])
          if (r.type === TradeRequirementNode.TYPE_COIN) {
            this._canOfferCreditFurni = true;
          } else {
            if (r.type === TradeRequirementNode.TYPE_FURNI && r.itemType != null) {
              if (r.itemType.isWallItem) {
                if (r.itemType.legacyPosterId.length > 0) {
                  this._legacyPosterIds.add(r.itemType.legacyPosterId);
                }
                this._wallItemTypeIds.add(r.itemType.typeId);
              } else {
                this._floorItemTypeIds.add(r.itemType.typeId);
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
    let t = groupItem.peek();
    return t == null
      ? false
      : t.isWallItem
        ? t.category === FurniCategory.POSTER && !this._legacyPosterIds.has(t.stuffData.getLegacyString())
          ? false
          : this._wallItemTypeIds.has(t.type)
        : this._floorItemTypeIds.has(t.type);
  }
};
