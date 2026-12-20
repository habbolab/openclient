var TraxSample = class TraxSample extends TraxSampleData {
  static {
    __name(this, "TraxSample");
  }
  static SAMPLE_FREQUENCY_44KHZ = "sample_44khz";
  static SAMPLE_FREQUENCY_22KHZ = "sample_22khz";
  static SAMPLE_FREQUENCY_11KHZ = "sample_11khz";
  static SAMPLE_SCALE_16BIT = "sample_16bit";
  static SAMPLE_SCALE_8BIT = "sample_8bit";
  static FADEOUT_LENGTH = 32;
  _disposed = false;
  _usedInSongs = [];
  _usageTimeStamp = 0;
  get usageCount() {
    return this._usedInSongs?.length ?? 0;
  }
  get usageTimeStamp() {
    return this._usageTimeStamp;
  }
  get disposed() {
    return this._disposed;
  }
  constructor(e, t, r = TraxSample.SAMPLE_FREQUENCY_44KHZ, a = TraxSample.SAMPLE_SCALE_16BIT) {
    super(t);
    let s = 65536;
    switch (r) {
      case TraxSample.SAMPLE_FREQUENCY_22KHZ:
        this._sampleRepeats = 2;
        break;
      case TraxSample.SAMPLE_FREQUENCY_11KHZ:
        this._sampleRepeats = 4;
        break;
      default:
        this._sampleRepeats = 1;
        break;
    }
    switch (a) {
      case TraxSample.SAMPLE_SCALE_8BIT:
        this._samplesPerValue = 4;
        s = 256;
        break;
      default:
        this._samplesPerValue = 2;
        s = 65536;
        break;
    }
    let o = this._samplesPerValue * this._sampleRepeats;
    let d = Math.floor(e.length / 8);
    d = Math.floor(d / o) * o;
    this._sampleData = new Int32Array(d / o);
    let c = 1 / (Number(s) / 2);
    e.position = 0;
    let f = 0;
    let l = d / this._sampleRepeats;
    for (let i = 0; i < l; i++) {
      let _ = e.readFloat();
      e.readFloat();
      for (let j = 2; j <= this._sampleRepeats; j++) {
        let m = e.readFloat();
        e.readFloat();
        let v = Number(j);
        _ = (_ * (v - 1)) / v + Number(m) / v;
      }
      if (i >= l - 1 - TraxSample.FADEOUT_LENGTH) {
        _ *= (l - i - 1) / Number(TraxSample.FADEOUT_LENGTH);
      }
      let u = Math.trunc((_ + 1) / c);
      if (u < 0) {
        u = 0;
      } else {
        if (u >= s) {
          u = s - 1;
        }
      }
      f = (Math.imul(f, s) + u) | 0;
      if (i % this._samplesPerValue === this._samplesPerValue - 1) {
        this._sampleData[Math.floor(i / this._samplesPerValue)] = f;
        f = 0;
      }
    }
  }
  dispose() {
    if (!this._disposed) {
      this._sampleData = null;
      this._usedInSongs = null;
      this._disposed = true;
    }
  }
  setUsageFromSong(usedInSong, usageTimeStamp) {
    if (this._usedInSongs != null) {
      if (!this._usedInSongs.includes(usedInSong)) {
        this._usedInSongs.push(usedInSong);
      }
      this._usageTimeStamp = usageTimeStamp;
    }
  }
  isUsedFromSong(e) {
    return this._usedInSongs?.includes(e) ?? false;
  }
};
