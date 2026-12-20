var TraxSamplePacks = class {
  static {
    __name(this, "TraxSamplePacks");
  }
  static _r52c3981d5b80c0 = 9;
  static _rc188d429e75a88 = 72;
  static _rd1eb538f3c5a0c = { 80: 737, 81: 746 };
  static get _r94a104fab15fd0() {
    let ids = Object.keys(this._rd1eb538f3c5a0c)
      .map(Number)
      .sort((left, right) => left - right);
    for (let i = 1; i <= this._rc188d429e75a88; i++) ids.push(i);
    return ids;
  }
  static _re52ada429e40ae(packId, sampleIndex) {
    packId |= 0;
    sampleIndex |= 0;
    if (sampleIndex < 1 || sampleIndex > this._r52c3981d5b80c0) return 0;
    if (packId >= 1 && packId <= this._rc188d429e75a88) return (packId - 1) * this._r52c3981d5b80c0 + sampleIndex;
    let firstSampleId = this._rd1eb538f3c5a0c[packId];
    return firstSampleId > 0 ? firstSampleId + sampleIndex - 1 : 0;
  }
  static _r0e11451aa00df4(sampleId) {
    sampleId |= 0;
    if (sampleId >= 1 && sampleId <= this._rc188d429e75a88 * this._r52c3981d5b80c0) return true;
    for (let packStart of Object.values(this._rd1eb538f3c5a0c))
      if (sampleId >= packStart && sampleId < packStart + this._r52c3981d5b80c0) return true;
    return false;
  }
};
