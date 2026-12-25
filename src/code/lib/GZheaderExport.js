var GZheaderExport = GZheader;
var inflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: PAKO_INFLATE_Z_NO_FLUSH,
  Z_FINISH: PAKO_INFLATE_Z_FINISH,
  Z_OK: PAKO_INFLATE_Z_OK,
  Z_STREAM_END: PAKO_INFLATE_Z_STREAM_END,
  Z_NEED_DICT: PAKO_INFLATE_Z_NEED_DICT,
  Z_STREAM_ERROR: PAKO_INFLATE_Z_STREAM_ERROR,
  Z_DATA_ERROR: PAKO_INFLATE_Z_DATA_ERROR,
  Z_MEM_ERROR: PAKO_INFLATE_Z_MEM_ERROR,
} = pakoZlibConstants;
function PakoInflateStream(userOptions) {
  this.options = pakoCommon.assign({ chunkSize: 1024 * 64, windowBits: 15, to: "" }, userOptions || {});
  let options = this.options;
  if (options.raw && options.windowBits >= 0 && options.windowBits < 16) {
    options.windowBits = -options.windowBits;
    if (options.windowBits === 0) {
      options.windowBits = -15;
    }
  }
  if (options.windowBits >= 0 && options.windowBits < 16 && !(userOptions && userOptions.windowBits)) {
    options.windowBits += 32;
  }
  if (options.windowBits > 15 && options.windowBits < 48 && (options.windowBits & 15) === 0) {
    options.windowBits |= 15;
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let status = inflate_1.inflateInit2(this.strm, options.windowBits);
  if (status !== PAKO_INFLATE_Z_OK) throw new Error(messages[status]);
  this.header = new GZheaderExport();
  inflate_1.inflateGetHeader(this.strm, this.header);
  if (
    options.dictionary &&
    (typeof options.dictionary == "string"
      ? (options.dictionary = pakoStrings.string2buf(options.dictionary))
      : inflateObjectToString.call(options.dictionary) === "[object ArrayBuffer]" &&
        (options.dictionary = new Uint8Array(options.dictionary)),
    options.raw &&
      ((status = inflate_1.inflateSetDictionary(this.strm, options.dictionary)), status !== PAKO_INFLATE_Z_OK))
  )
    throw new Error(messages[status]);
}
__name(PakoInflateStream, "Inflate$1");
PakoInflateStream.prototype.push = function (data, mode) {
  let strm = this.strm;
  let chunkSize = this.options.chunkSize;
  let dictionary = this.options.dictionary;
  let status;
  let flushMode;
  let availOut;
  if (this.ended) return false;
  for (
    mode === ~~mode
      ? (flushMode = mode)
      : (flushMode = mode === true ? PAKO_INFLATE_Z_FINISH : PAKO_INFLATE_Z_NO_FLUSH),
      inflateObjectToString.call(data) === "[object ArrayBuffer]"
        ? (strm.input = new Uint8Array(data))
        : (strm.input = data),
      strm.next_in = 0,
      strm.avail_in = strm.input.length;
    ;
  ) {
    for (
      strm.avail_out === 0 &&
        ((strm.output = new Uint8Array(chunkSize)), (strm.next_out = 0), (strm.avail_out = chunkSize)),
        status = inflate_1.inflate(strm, flushMode),
        status === PAKO_INFLATE_Z_NEED_DICT &&
          dictionary &&
          ((status = inflate_1.inflateSetDictionary(strm, dictionary)),
          status === PAKO_INFLATE_Z_OK
            ? (status = inflate_1.inflate(strm, flushMode))
            : status === PAKO_INFLATE_Z_DATA_ERROR && (status = PAKO_INFLATE_Z_NEED_DICT));
      strm.avail_in > 0 && status === PAKO_INFLATE_Z_STREAM_END && strm.state.wrap > 0 && data[strm.next_in] !== 0;
    ) {
      inflate_1.inflateReset(strm);
      status = inflate_1.inflate(strm, flushMode);
    }
    switch (status) {
      case PAKO_INFLATE_Z_STREAM_ERROR:
      case PAKO_INFLATE_Z_DATA_ERROR:
      case PAKO_INFLATE_Z_NEED_DICT:
      case PAKO_INFLATE_Z_MEM_ERROR:
        this.onEnd(status);
        this.ended = true;
        return false;
    }
    availOut = strm.avail_out;
    if (strm.next_out && (strm.avail_out === 0 || status === PAKO_INFLATE_Z_STREAM_END))
      if (this.options.to === "string") {
        let utf8Border = pakoStrings.utf8border(strm.output, strm.next_out);
        let tailLength = strm.next_out - utf8Border;
        let text = pakoStrings.buf2string(strm.output, utf8Border);
        strm.next_out = tailLength;
        strm.avail_out = chunkSize - tailLength;
        if (tailLength) {
          strm.output.set(strm.output.subarray(utf8Border, utf8Border + tailLength), 0);
        }
        this.onData(text);
      } else this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
    if (!(status === PAKO_INFLATE_Z_OK && availOut === 0)) {
      if (status === PAKO_INFLATE_Z_STREAM_END) {
        status = inflate_1.inflateEnd(this.strm);
        this.onEnd(status);
        this.ended = true;
        return true;
      }
      if (strm.avail_in === 0) break;
    }
  }
  return true;
};
PakoInflateStream.prototype.onData = function (chunk) {
  this.chunks.push(chunk);
};
PakoInflateStream.prototype.onEnd = function (err) {
  if (err === PAKO_INFLATE_Z_OK) {
    if (this.options.to === "string") {
      this.result = this.chunks.join("");
    } else {
      this.result = pakoCommon.flattenChunks(this.chunks);
    }
  }
  this.chunks = [];
  this.err = err;
  this.msg = this.strm.msg;
};
function pakoInflateBuffer(input, options) {
  let pakoInflateStream = new PakoInflateStream(options);
  pakoInflateStream.push(input);
  if (pakoInflateStream.err) throw pakoInflateStream.msg || messages[pakoInflateStream.err];
  return pakoInflateStream.result;
}
__name(pakoInflateBuffer, "inflate$1");
function pakoInflateRaw(input, options) {
  options = options || {};
  options.raw = true;
  return pakoInflateBuffer(input, options);
}
__name(pakoInflateRaw, "inflateRaw$1");
