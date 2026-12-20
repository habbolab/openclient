var TraxSampleData = class TraxSampleData {
  constructor(id) {
    this._id = id;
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
  static fromSnapshot(snapshot) {
    let traxSampleData = new TraxSampleData(snapshot.id);
    traxSampleData._sampleData = snapshot.data;
    traxSampleData._samplesPerValue = snapshot.samplesPerValue;
    traxSampleData._sampleRepeats = snapshot.sampleRepeats;
    return traxSampleData;
  }
  setSample(buffer, bufferOffset, count, position) {
    if (buffer == null || this._sampleData == null) return position;
    let samplesPerEntry = this._samplesPerValue * this._sampleRepeats;
    position = Math.floor(position / samplesPerEntry);
    if (bufferOffset < 0) {
      count += bufferOffset;
      bufferOffset = 0;
    }
    if (count > buffer.length - bufferOffset) {
      count = buffer.length - bufferOffset;
    }
    let entryCount = Math.floor(count / samplesPerEntry);
    let padCount = 0;
    if (entryCount > this._sampleData.length - position) {
      padCount = (entryCount - (this._sampleData.length - position)) * samplesPerEntry;
      entryCount = this._sampleData.length - position;
      if (padCount > buffer.length - bufferOffset) {
        padCount = buffer.length - bufferOffset;
      }
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          buffer[bufferOffset++] = ((packedValue >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          buffer[bufferOffset++] = (packedValue & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          buffer[bufferOffset++] = (((packedValue >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] = (((packedValue >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] = (((packedValue >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] = ((packedValue & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          let sampleValue = ((packedValue >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
          sampleValue = (packedValue & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
        }
      else if (this._samplesPerValue === 4)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          let sampleValue = (((packedValue >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
          sampleValue = (((packedValue >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
          sampleValue = (((packedValue >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
          sampleValue = ((packedValue & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] = sampleValue;
        }
    }
    for (; padCount-- > 0;) buffer[bufferOffset++] = 0;
    return position * samplesPerEntry;
  }
  addSample(buffer, bufferOffset, count, position) {
    if (buffer == null || this._sampleData == null) return position;
    let samplesPerEntry = this._samplesPerValue * this._sampleRepeats;
    position = Math.floor(position / samplesPerEntry);
    if (bufferOffset < 0) {
      count += bufferOffset;
      bufferOffset = 0;
    }
    if (count > buffer.length - bufferOffset) {
      count = buffer.length - bufferOffset;
    }
    let entryCount = Math.floor(count / samplesPerEntry);
    if (entryCount > this._sampleData.length - position) {
      entryCount = this._sampleData.length - position;
    }
    if (this._sampleRepeats === 1) {
      if (this._samplesPerValue === 2)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          buffer[bufferOffset++] += ((packedValue >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          buffer[bufferOffset++] += (packedValue & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
        }
      else if (this._samplesPerValue === 4)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          buffer[bufferOffset++] +=
            (((packedValue >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] +=
            (((packedValue >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] += (((packedValue >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          buffer[bufferOffset++] += ((packedValue & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
        }
    } else if (this._sampleRepeats >= 2) {
      if (this._samplesPerValue === 2)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          let sampleValue = ((packedValue >> 16) & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
          sampleValue = (packedValue & TraxSampleData.MASK_16BIT) - TraxSampleData.OFFSET_16BIT;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
        }
      else if (this._samplesPerValue === 4)
        for (; entryCount-- > 0;) {
          let packedValue = this._sampleData[position++] ?? 0;
          let sampleValue = (((packedValue >> 24) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
          sampleValue = (((packedValue >> 16) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
          sampleValue = (((packedValue >> 8) & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
          sampleValue = ((packedValue & TraxSampleData.MASK_8BIT) - TraxSampleData.OFFSET_8BIT) << 8;
          for (let j = this._sampleRepeats; j > 0; j--) buffer[bufferOffset++] += sampleValue;
        }
    }
    return position * samplesPerEntry;
  }
};
