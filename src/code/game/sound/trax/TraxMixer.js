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
    __name(this, "TraxMixer");
  }
  static BUFFER_LENGTH = 8192;
  _mixingBuffer = new Array(TraxMixer.BUFFER_LENGTH).fill(0);
  _position;
  read(output, clip) {
    let sampleCount = Math.min(TraxMixer.BUFFER_LENGTH, this._end - this._position);
    if (sampleCount <= 0) return 0;
    this.mixNextBlock();
    let totalLength = this._end - this._mixStartPosition;
    for (let i = 0; i < sampleCount; i++) {
      let mixPosition = this._position - this._mixStartPosition + i;
      let value = Number(this._mixingBuffer[i] ?? 0) * TraxSampleData.SAMPLE_VALUE_MULTIPLIER;
      if (this._mixFadeInLength > 0 && mixPosition < this._mixFadeInLength) {
        value *= mixPosition / this._mixFadeInLength;
      }
      if (this._mixFadeOutLength > 0 && totalLength - mixPosition <= this._mixFadeOutLength) {
        value *= Math.max(0, (totalLength - mixPosition) / this._mixFadeOutLength);
      }
      output[i] = clip ? Math.max(-1, Math.min(1, value)) : value;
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
