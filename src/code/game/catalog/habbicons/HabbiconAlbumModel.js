var HabbiconAlbumModel = class {
  static {
    __name(this, "HabbiconAlbumModel");
  }
  sets = [];
  _roomVariablesList = [];
  favouriteGroups = [];
  stats = new HabbiconAlbumStats();
  findSetById(setId) {
    return this.sets.find((albumSet) => albumSet != null && albumSet.id === setId) ?? null;
  }
  findSetByCollectionId(collectionId) {
    return this.sets.find((albumSet) => albumSet != null && albumSet.collectionId === collectionId) ?? null;
  }
  findEntryByHabbiconId(habbiconId) {
    for (let albumSet of this.sets)
      if (albumSet != null) {
        for (let entry of albumSet.habbicons) if (entry != null && entry.habbiconId === habbiconId) return entry;
        if (albumSet.rewardHabbicon != null && albumSet.rewardHabbicon.habbiconId === habbiconId)
          return albumSet.rewardHabbicon;
      }
    return null;
  }
};
