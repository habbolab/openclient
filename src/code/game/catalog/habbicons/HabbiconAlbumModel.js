var HabbiconAlbumModel = class {
  static {
    __name(this, "HabbiconAlbumModel");
  }
  sets = [];
  _roomVariablesList = [];
  favouriteGroups = [];
  stats = new HabbiconAlbumStats();
  findSetById(e) {
    return this.sets.find((t) => t != null && t.id === e) ?? null;
  }
  findSetByCollectionId(e) {
    return this.sets.find((t) => t != null && t.collectionId === e) ?? null;
  }
  findEntryByHabbiconId(e) {
    for (let t of this.sets)
      if (t != null) {
        for (let r of t.habbicons) if (r != null && r.habbiconId === e) return r;
        if (t.rewardHabbicon != null && t.rewardHabbicon.habbiconId === e) return t.rewardHabbicon;
      }
    return null;
  }
};
