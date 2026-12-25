var TraxSamplePacks = class {
  static {
    __name(this, "TraxSamplePacks");
  }
  static SAMPLES_PER_PACK = 9;
  static SEQUENTIAL_PACK_COUNT = 72;
  static EXTRA_PACK_FIRST_SAMPLE_IDS = { 80: 737, 81: 746 };
  static get allPackIds() {
    let ids = Object.keys(this.EXTRA_PACK_FIRST_SAMPLE_IDS)
      .map(Number)
      .sort((left, right) => left - right);
    for (let i = 1; i <= this.SEQUENTIAL_PACK_COUNT; i++) ids.push(i);
    return ids;
  }
  static getPackSampleId(packId, sampleIndex) {
    packId |= 0;
    sampleIndex |= 0;
    if (sampleIndex < 1 || sampleIndex > this.SAMPLES_PER_PACK) return 0;
    if (packId >= 1 && packId <= this.SEQUENTIAL_PACK_COUNT) return (packId - 1) * this.SAMPLES_PER_PACK + sampleIndex;
    let firstSampleId = this.EXTRA_PACK_FIRST_SAMPLE_IDS[packId];
    return firstSampleId > 0 ? firstSampleId + sampleIndex - 1 : 0;
  }
  static isValidSampleId(sampleId) {
    sampleId |= 0;
    if (sampleId >= 1 && sampleId <= this.SEQUENTIAL_PACK_COUNT * this.SAMPLES_PER_PACK) return true;
    for (let packStart of Object.values(this.EXTRA_PACK_FIRST_SAMPLE_IDS))
      if (sampleId >= packStart && sampleId < packStart + this.SAMPLES_PER_PACK) return true;
    return false;
  }
};
