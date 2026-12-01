var HabbiconSetModel = class {
  static {
    __name(this, "HabbiconSetModel");
  }
  id = null;
  collectionId = 0;
  name = null;
  title = null;
  description = null;
  collectionImage = null;
  habbicons = [];
  rewardHabbicon = null;
  completed = 0;
  total = 0;
  priceCredits = 0;
  priceActivityPoints = 0;
  activityPointType = 0;
  canBuy = false;
  get complete() {
    return this.total > 0 && this.completed >= this.total;
  }
  get progressRatio() {
    return this.total <= 0 ? 0 : Math.max(0, Math.min(1, this.completed / this.total));
  }
};
