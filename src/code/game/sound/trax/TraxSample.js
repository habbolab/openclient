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
  constructor(byteArray, id, frequency = TraxSample.SAMPLE_FREQUENCY_44KHZ, scale = TraxSample.SAMPLE_SCALE_16BIT) {
    super(id);
    let valueRange = 65536;
    switch (frequency) {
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
    switch (scale) {
      case TraxSample.SAMPLE_SCALE_8BIT:
        this._samplesPerValue = 4;
        valueRange = 256;
        break;
      default:
        this._samplesPerValue = 2;
        valueRange = 65536;
        break;
    }
    let samplesPerEntry = this._samplesPerValue * this._sampleRepeats;
    let sampleCount = Math.floor(byteArray.length / 8);
    sampleCount = Math.floor(sampleCount / samplesPerEntry) * samplesPerEntry;
    this._sampleData = new Int32Array(sampleCount / samplesPerEntry);
    let quantStep = 1 / (Number(valueRange) / 2);
    byteArray.position = 0;
    let packed = 0;
    let frameCount = sampleCount / this._sampleRepeats;
    for (let i = 0; i < frameCount; i++) {
      let value = byteArray.readFloat();
      byteArray.readFloat();
      for (let j = 2; j <= this._sampleRepeats; j++) {
        let nextValue = byteArray.readFloat();
        byteArray.readFloat();
        let divisor = Number(j);
        value = (value * (divisor - 1)) / divisor + Number(nextValue) / divisor;
      }
      if (i >= frameCount - 1 - TraxSample.FADEOUT_LENGTH) {
        value *= (frameCount - i - 1) / Number(TraxSample.FADEOUT_LENGTH);
      }
      let quantized = Math.trunc((value + 1) / quantStep);
      if (quantized < 0) {
        quantized = 0;
      } else {
        if (quantized >= valueRange) {
          quantized = valueRange - 1;
        }
      }
      packed = (Math.imul(packed, valueRange) + quantized) | 0;
      if (i % this._samplesPerValue === this._samplesPerValue - 1) {
        this._sampleData[Math.floor(i / this._samplesPerValue)] = packed;
        packed = 0;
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
  isUsedFromSong(songId) {
    return this._usedInSongs?.includes(songId) ?? false;
  }
};
