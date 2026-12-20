var TraxSampleData = class TraxSampleData {
  constructor(e) {
    this._id = e;
  }
  static {
    __name(this, "TraxSampleData");
  }
  static SAMPLE_VALUE_MULTIPLIER = 1 / 32768;
  static MASK_8BIT = 255;
  static MASK_16BIT = 65535;
  static OFFSET_8BIT = 127;
  static OFFSET_16BIT = 32767;
  _sampleData = null;
  _samplesPerValue = 2;
  _sampleRepeats = 1;
  get id() {
    return this._id;
  }
  get length() {
    return (this._sampleData?.length ?? 0) * this._samplesPerValue * this._sampleRepeats;
  }
  snapshot() {
    return {
      id: this._id,
      data: this._sampleData?.slice() ?? new Int32Array(0),
      samplesPerValue: this._samplesPerValue,
      sampleRepeats: this._sampleRepeats,
    };
  }
  static fromSnapshot(e) {
    let traxSampleData = new TraxSampleData(e.id);
    traxSampleData._sampleData = e.data;
    traxSampleData._samplesPerValue = e.samplesPerValue;
    traxSampleData._sampleRepeats = e.sampleRepeats;
    return traxSampleData;
  }
  setSample(e, t, r, a) {
    if (e == null || this._sampleData == null) return a;
    let s = this._samplesPerValue * this._sampleRepeats;
    a = Math.floor(a / s);
    if (t < 0) {
      r += t;
      t = 0;
    }
    if (r > e.length - t) {
      r = e.length - t;
    }
    let o = Math.floor(r / s);
    let d = 0;
    if (o > this._sampleData.length - a) {
      d = (o - (this._sampleData.length - a)) * s;
      o = this._sampleData.length - a;
      if (d > e.length - t) {
        d = e.length - t;
      }
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; o-- > 0;) {
          let c = this._sampleData[a++] ?? 0;
          e[t++] = ((c >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          e[t++] = (c & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; o-- > 0;) {
          let c = this._sampleData[a++] ?? 0;
          e[t++] = (((c >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] = (((c >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] = (((c >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] = ((c & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; o-- > 0;) {
          let c = this._sampleData[a++] ?? 0;
          let f = ((c >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
          f = (c & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
        }
      else if (this._samplesPerValue === 4)
        for (; o-- > 0;) {
          let c = this._sampleData[a++] ?? 0;
          let f = (((c >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
          f = (((c >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
          f = (((c >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
          f = ((c & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] = f;
        }
    }
    for (; d-- > 0;) e[t++] = 0;
    return a * s;
  }
  addSample(e, t, r, a) {
    if (e == null || this._sampleData == null) return a;
    let s = this._samplesPerValue * this._sampleRepeats;
    a = Math.floor(a / s);
    if (t < 0) {
      r += t;
      t = 0;
    }
    if (r > e.length - t) {
      r = e.length - t;
    }
    let o = Math.floor(r / s);
    if (o > this._sampleData.length - a) {
      o = this._sampleData.length - a;
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; o-- > 0;) {
          let d = this._sampleData[a++] ?? 0;
          e[t++] += ((d >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          e[t++] += (d & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; o-- > 0;) {
          let d = this._sampleData[a++] ?? 0;
          e[t++] += (((d >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] += (((d >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] += (((d >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          e[t++] += ((d & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; o-- > 0;) {
          let d = this._sampleData[a++] ?? 0;
          let c = ((d >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
          c = (d & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
        }
      else if (this._samplesPerValue === 4)
        for (; o-- > 0;) {
          let d = this._sampleData[a++] ?? 0;
          let c = (((d >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
          c = (((d >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
          c = (((d >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
          c = ((d & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) e[t++] += c;
        }
    }
    return a * s;
  }
};
