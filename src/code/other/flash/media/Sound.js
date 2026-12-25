var Sound = class Sound extends EventDispatcher {
  static {
    __name(this, "Sound");
  }
  OUTPUT_SAMPLE_RATE = null;
  _decodePromise = null;
  _isBuffering = false;
  _loadAbortController = null;
  constructor(source = null) {
    super();
    if (source != null) {
      this.assignSoundSource(source);
    }
  }
  get length() {
    return (this.OUTPUT_SAMPLE_RATE?.duration ?? 0) * 1e3;
  }
  get isBuffering() {
    return this._isBuffering;
  }
  get audioBuffer() {
    return this.OUTPUT_SAMPLE_RATE;
  }
  play(startTime = 0, loops = 0, soundTransform = null) {
    let soundChannel = new SoundChannel(this, startTime, loops, soundTransform ?? new SoundTransform());
    soundChannel.start();
    return soundChannel;
  }
  playWorkletStream(config, soundTransform = new SoundTransform()) {
    let soundChannel = new SoundChannel(this, 0, 0, soundTransform);
    soundChannel.startWorkletStream(config);
    return soundChannel;
  }
  loadPCMFromByteArray(bytes, sampleCount, format = "float", stereo = true, sampleRate = defaultSampleRate) {
    let audioContext = getAudioContext();
    if (audioContext == null) return;
    let channelCount = stereo ? 2 : 1;
    let frameCount = Math.max(0, sampleCount | 0);
    let buffer = audioContext.createBuffer(channelCount, frameCount, sampleRate);
    let channels = Array.from({ length: channelCount }, (unusedChannel, channelIndex) =>
      buffer.getChannelData(channelIndex),
    );
    let rawBytes = bytes.toUint8Array();
    let dataView = new DataView(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);
    let littleEndian = bytes.endian === "littleEndian";
    let byteOffset = 0;
    if (format === "float")
      for (let i = 0; i < frameCount; i++)
        for (let j = 0; j < channelCount; j++) {
          let sample = 0;
          if (byteOffset + 4 <= rawBytes.byteLength) {
            sample = dataView.getFloat32(byteOffset, littleEndian);
            byteOffset += 4;
          }
          channels[j][i] = clampSample(sample);
        }
    else if (format === "short")
      for (let i = 0; i < frameCount; i++)
        for (let j = 0; j < channelCount; j++) {
          let sample = 0;
          if (byteOffset + 2 <= rawBytes.byteLength) {
            sample = dataView.getInt16(byteOffset, littleEndian) / 32768;
            byteOffset += 2;
          }
          channels[j][i] = clampSample(sample);
        }
    else if (format === "byte")
      for (let i = 0; i < frameCount; i++)
        for (let j = 0; j < channelCount; j++) {
          let sample = 0;
          if (byteOffset < rawBytes.byteLength) {
            sample = (rawBytes[byteOffset] - 128) / 128;
            byteOffset += 1;
          }
          channels[j][i] = clampSample(sample);
        }
    else throw new Error(`Unsupported PCM format: ${format}`);
    this.setAudioBuffer(buffer);
  }
  extract(target, length, startPosition = 0) {
    if (this.OUTPUT_SAMPLE_RATE == null) return 0;
    let start = Math.max(0, startPosition | 0);
    let sampleRate = this.OUTPUT_SAMPLE_RATE.sampleRate;
    let available = Math.max(0, Math.floor((this.OUTPUT_SAMPLE_RATE.length * defaultSampleRate) / sampleRate - start));
    let count = Math.max(0, Math.min(length | 0, available));
    let channelData = this.OUTPUT_SAMPLE_RATE.getChannelData(0);
    let rightChannel =
      this.OUTPUT_SAMPLE_RATE.numberOfChannels > 1 ? this.OUTPUT_SAMPLE_RATE.getChannelData(1) : channelData;
    let uint8Array = new Uint8Array(count * 8);
    let dataView = new DataView(uint8Array.buffer);
    let littleEndian = target.endian === "littleEndian";
    let writeOffset = 0;
    for (let i = 0; i < count; i++) {
      let sourcePosition = ((start + i) * sampleRate) / defaultSampleRate;
      let index = Math.floor(sourcePosition);
      let nextIndex = Math.min(index + 1, this.OUTPUT_SAMPLE_RATE.length - 1);
      let fraction = sourcePosition - index;
      let left0 = channelData[index] ?? 0;
      let left1 = channelData[nextIndex] ?? 0;
      let right0 = rightChannel[index] ?? 0;
      let right1 = rightChannel[nextIndex] ?? 0;
      let leftSample = left0 + (left1 - left0) * fraction;
      let rightSample = right0 + (right1 - right0) * fraction;
      dataView.setFloat32(writeOffset, leftSample, littleEndian);
      dataView.setFloat32(writeOffset + 4, rightSample, littleEndian);
      writeOffset += 8;
    }
    target.writeBytes(ByteArray.wrapBytes(uint8Array));
    return count;
  }
  load(request) {
    let url = resolveHttpRequestUrl(request.url ?? "");
    if (url.length === 0) return;
    this._isBuffering = true;
    this._loadAbortController?.abort();
    let abortController = new AbortController();
    this._loadAbortController = abortController;
    this._decodePromise = fetch(url, { signal: abortController.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Sound request failed with status ${response.status}`);
        let arrayBuffer = await response.arrayBuffer();
        return this.decodeAudioData(arrayBuffer, abortController.signal);
      })
      .catch(() => {
        if (!abortController.signal.aborted) {
          this._isBuffering = false;
          this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
        }
        return null;
      })
      .finally(() => {
        if (this._loadAbortController === abortController) {
          this._loadAbortController = null;
        }
      });
  }
  close() {
    this._loadAbortController?.abort();
    this._loadAbortController = null;
    this._isBuffering = false;
  }
  whenReady() {
    return this.OUTPUT_SAMPLE_RATE != null
      ? Promise.resolve(this.OUTPUT_SAMPLE_RATE)
      : (this._decodePromise ?? Promise.resolve(null));
  }
  assignSoundSource(source) {
    if (source instanceof Sound) {
      this.OUTPUT_SAMPLE_RATE = source.OUTPUT_SAMPLE_RATE;
      this._decodePromise = source._decodePromise;
      this._isBuffering = source._isBuffering;
      return;
    }
    if (source instanceof ByteArray || source instanceof ArrayBuffer || source instanceof Uint8Array) {
      this._isBuffering = true;
      this._decodePromise = this.decodeAudioData(copyToArrayBuffer(source));
      return;
    }
    this.setAudioBuffer(source);
  }
  async decodeAudioData(data, signal) {
    try {
      let offlineAudioContext = getOfflineAudioContext();
      if (offlineAudioContext == null) {
        this._isBuffering = false;
        return null;
      }
      let decodedBuffer = await offlineAudioContext.decodeAudioData(data);
      return signal?.aborted ? null : (this.setAudioBuffer(decodedBuffer), decodedBuffer);
    } catch {
      if (!signal?.aborted) {
        this._isBuffering = false;
        this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR));
      }
      return null;
    }
  }
  setAudioBuffer(OUTPUT_SAMPLE_RATE) {
    this.OUTPUT_SAMPLE_RATE = OUTPUT_SAMPLE_RATE;
    this._isBuffering = false;
    this.dispatchEvent(new FlashEvent(FlashEvent.COMPLETE));
  }
};
