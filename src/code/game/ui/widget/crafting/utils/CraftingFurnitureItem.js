var CraftingFurnitureItem = class extends EventDispatcher {
  constructor(recipeCode, productCode, furnitureData) {
    super();
    this._recipeCode = recipeCode;
    this._productCode = productCode;
    this._furnitureData = furnitureData;
  }
  static {
    __name(this, "CraftingFurnitureItem");
  }
  _inventoryIds = [];
  _mixerIds = [];
  get recipeCode() {
    return this._recipeCode;
  }
  get furnitureData() {
    return this._furnitureData;
  }
  get productCode() {
    return this._productCode;
  }
  get typeId() {
    return this._furnitureData?.id ?? -1;
  }
  get countInInventory() {
    return this._inventoryIds.length;
  }
  set inventoryIds(t) {
    this._inventoryIds = [...t];
  }
  getItemToMixer() {
    if (this.countInInventory === 0) return 0;
    let t = this._inventoryIds.shift() ?? 0;
    this._mixerIds.push(t);
    return t;
  }
  returnItemToInventory(t) {
    this._inventoryIds.push(t);
    let index = this._mixerIds.indexOf(t);
    if (index >= 0) {
      this._mixerIds.splice(index, 1);
    }
  }
};
