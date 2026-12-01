var HabbiconAlbumStats = class {
  static {
    __name(this, "HabbiconAlbumStats");
  }
  ownedHabbicons = 0;
  completedSets = 0;
  collected = 0;
  total = 0;
  get progressRatio() {
    return this.total <= 0 ? 0 : Math.max(0, Math.min(1, this.collected / this.total));
  }
};
