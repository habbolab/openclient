var m = Object.defineProperty;
var h = (target, value) => m(target, "name", { value, configurable: true });
var TraxSampleData = class TraxSampleData {
  constructor(id) {
    this._id = id;
  }
  static {
    h(this, "TraxSampleData");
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
var TraxMixer = class TraxMixer {
  constructor(channelSequences, length, mixStartPosition, end, mixFadeInLength, mixFadeOutLength) {
    this._channelSequences = channelSequences;
    this._length = length;
    this._mixStartPosition = mixStartPosition;
    this._end = end;
    this._mixFadeInLength = mixFadeInLength;
    this._mixFadeOutLength = mixFadeOutLength;
    this._position = mixStartPosition;
  }
  static {
    h(this, "TraxMixer");
  }
  static BUFFER_LENGTH = 8192;
  _mixingBuffer = new Array(TraxMixer.BUFFER_LENGTH).fill(0);
  _position;
  read(output, clip) {
    let sampleCount = Math.min(TraxMixer.BUFFER_LENGTH, this._end - this._position);
    if (sampleCount <= 0) return 0;
    this.mixNextBlock();
    let totalLength = this._end - this._mixStartPosition;
    for (let index = 0; index < sampleCount; index++) {
      let mixPosition = this._position - this._mixStartPosition + index;
      let value = Number(this._mixingBuffer[index] ?? 0) * TraxSampleData.SAMPLE_VALUE_MULTIPLIER;
      if (this._mixFadeInLength > 0 && mixPosition < this._mixFadeInLength) {
        value *= mixPosition / this._mixFadeInLength;
      }
      if (this._mixFadeOutLength > 0 && totalLength - mixPosition <= this._mixFadeOutLength) {
        value *= Math.max(0, (totalLength - mixPosition) / this._mixFadeOutLength);
      }
      output[index] = clip ? Math.max(-1, Math.min(1, value)) : value;
    }
    this._position += TraxMixer.BUFFER_LENGTH;
    return sampleCount;
  }
  mixNextBlock() {
    let length = this._channelSequences.length;
    for (let i = length - 1; i >= 0; i--) {
      let sequence = this._channelSequences[i];
      let sequenceIndex = 0;
      for (; sequenceIndex < sequence.length && (sequence[sequenceIndex]?.start ?? 0) < this._position;)
        sequenceIndex++;
      sequenceIndex--;
      let currentSample = sequence[sequenceIndex]?.sample ?? null;
      let sampleOffset = 0;
      if (currentSample != null) {
        let start = sequence[sequenceIndex]?.start ?? 0;
        sampleOffset = this._position - start;
        if (currentSample.id === 0 || sampleOffset < 0) {
          currentSample = null;
        }
      }
      let blockLength = TraxMixer.BUFFER_LENGTH;
      if (this._length - this._position < blockLength) {
        blockLength = this._length - this._position;
      }
      let written = 0;
      for (; written < blockLength;) {
        let chunkLength = blockLength;
        if (sequenceIndex < sequence.length - 1) {
          let start = sequence[sequenceIndex + 1]?.start ?? 0;
          if (blockLength + this._position >= start) {
            chunkLength = start - this._position;
          }
        }
        if (chunkLength > blockLength - written) {
          chunkLength = blockLength - written;
        }
        if (i === length - 1) {
          if (currentSample != null) {
            sampleOffset = currentSample.setSample(this._mixingBuffer, written, chunkLength, sampleOffset);
            written += chunkLength;
          } else for (let k = 0; k < chunkLength; k++) this._mixingBuffer[written++] = 0;
        } else {
          if (currentSample != null) {
            sampleOffset = currentSample.addSample(this._mixingBuffer, written, chunkLength, sampleOffset);
          }
          written += chunkLength;
        }
        if (written < blockLength) {
          let sample = sequence[++sequenceIndex]?.sample ?? null;
          currentSample = sample == null || sample.id === 0 ? null : sample;
          sampleOffset = 0;
        }
      }
    }
  }
};
var p = class extends AudioWorkletProcessor {
  static {
    h(this, "_i288ef4fca03176");
  }
  _r08a34998cd006f;
  _r2268a6888394d4 = new Float32Array(TraxMixer.BUFFER_LENGTH);
  _workletBlockLength = 0;
  _r824ea26724a7c0 = 0;
  _started = false;
  _r4d78ed7d374fa2 = Number.POSITIVE_INFINITY;
  constructor(options) {
    super();
    let processorOptions = options.processorOptions;
    let samples = processorOptions.samples.map((snapshot) => TraxSampleData.fromSnapshot(snapshot));
    let sequence = processorOptions.sequence.map((track) =>
      track.map(([start, sampleIndex]) => ({ start, sample: samples[sampleIndex] })),
    );
    this._r08a34998cd006f = new TraxMixer(
      sequence,
      processorOptions.length,
      processorOptions.start,
      processorOptions.end,
      processorOptions.fadeIn,
      processorOptions.fadeOut,
    );
    this.port.onmessage = (event) => {
      if (event.data[0] === "stop") {
        this._r08a34998cd006f = null;
      } else {
        this._r4d78ed7d374fa2 = event.data[1];
      }
    };
  }
  process(i, outputs) {
    let output = outputs[0];
    if (this._r08a34998cd006f == null || output.length === 0) return false;
    if (!this._started) {
      this._started = true;
      this.port.postMessage(["started", currentTime]);
    }
    let length = output[0].length;
    for (let i = 0; i < length; i++) {
      if (currentTime + i / sampleRate >= this._r4d78ed7d374fa2) return this.complete();
      if (
        this._r824ea26724a7c0 === this._workletBlockLength &&
        ((this._workletBlockLength = this._r08a34998cd006f.read(this._r2268a6888394d4, true)),
        (this._r824ea26724a7c0 = 0),
        this._workletBlockLength === 0)
      )
        return this.complete();
      let sampleValue = this._r2268a6888394d4[this._r824ea26724a7c0++];
      for (let channel of output) channel[i] = sampleValue;
    }
    return true;
  }
  complete() {
    this._r08a34998cd006f = null;
    this.port.postMessage(["complete"]);
    return false;
  }
};
registerProcessor("habbo-trax", p);
