var zstream = ZStream;
var deflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: PAKO_DEFLATE_Z_NO_FLUSH,
  Z_SYNC_FLUSH: PAKO_DEFLATE_Z_SYNC_FLUSH,
  Z_FULL_FLUSH: PAKO_DEFLATE_Z_FULL_FLUSH,
  Z_FINISH: PAKO_DEFLATE_Z_FINISH,
  Z_OK: PAKO_DEFLATE_Z_OK,
  Z_STREAM_END: PAKO_DEFLATE_Z_STREAM_END,
  Z_DEFAULT_COMPRESSION: PAKO_DEFLATE_Z_DEFAULT_COMPRESSION,
  Z_DEFAULT_STRATEGY: PAKO_DEFLATE_Z_DEFAULT_STRATEGY,
  Z_DEFLATED: PAKO_DEFLATE_Z_DEFLATED,
} = pakoZlibConstants;
function PakoDeflate(userOptions) {
  this.options = pakoCommon.assign(
    {
      level: PAKO_DEFLATE_Z_DEFAULT_COMPRESSION,
      method: PAKO_DEFLATE_Z_DEFLATED,
      chunkSize: 16384,
      windowBits: 15,
      memLevel: 8,
      strategy: PAKO_DEFLATE_Z_DEFAULT_STRATEGY,
    },
    userOptions || {},
  );
  let options = this.options;
  if (options.raw && options.windowBits > 0) {
    options.windowBits = -options.windowBits;
  } else {
    if (options.gzip && options.windowBits > 0 && options.windowBits < 16) {
      options.windowBits += 16;
    }
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let status = deflateExports.deflateInit2(
    this.strm,
    options.level,
    options.method,
    options.windowBits,
    options.memLevel,
    options.strategy,
  );
  if (status !== PAKO_DEFLATE_Z_OK) throw new Error(messages[status]);
  if (options.header) {
    deflateExports.deflateSetHeader(this.strm, options.header);
  }
  if (options.dictionary) {
    let dictionary;
    if (typeof options.dictionary == "string") {
      dictionary = pakoStrings.string2buf(options.dictionary);
    } else {
      if (deflateObjectToString.call(options.dictionary) === "[object ArrayBuffer]") {
        dictionary = new Uint8Array(options.dictionary);
      } else {
        dictionary = options.dictionary;
      }
    }
    status = deflateExports.deflateSetDictionary(this.strm, dictionary);
    if (status !== PAKO_DEFLATE_Z_OK) throw new Error(messages[status]);
    this._dict_set = true;
  }
}
__name(PakoDeflate, "Deflate$1");
PakoDeflate.prototype.push = function (data, flush) {
  let strm = this.strm;
  let chunkSize = this.options.chunkSize;
  let status;
  let flushMode;
  if (this.ended) return false;
  for (
    flush === ~~flush
      ? (flushMode = flush)
      : (flushMode = flush === true ? PAKO_DEFLATE_Z_FINISH : PAKO_DEFLATE_Z_NO_FLUSH),
      typeof data == "string"
        ? (strm.input = pakoStrings.string2buf(data))
        : deflateObjectToString.call(data) === "[object ArrayBuffer]"
          ? (strm.input = new Uint8Array(data))
          : (strm.input = data),
      strm.next_in = 0,
      strm.avail_in = strm.input.length;
    ;
  ) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }
    if ((flushMode === PAKO_DEFLATE_Z_SYNC_FLUSH || flushMode === PAKO_DEFLATE_Z_FULL_FLUSH) && strm.avail_out <= 6) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }
    status = deflateExports.deflate(strm, flushMode);
    if (status === PAKO_DEFLATE_Z_STREAM_END) {
      if (strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
      }
      status = deflateExports.deflateEnd(this.strm);
      this.onEnd(status);
      this.ended = true;
      return status === PAKO_DEFLATE_Z_OK;
    }
    if (strm.avail_out === 0) {
      this.onData(strm.output);
      continue;
    }
    if (flushMode > 0 && strm.next_out > 0) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }
    if (strm.avail_in === 0) break;
  }
  return true;
};
PakoDeflate.prototype.onData = function (chunk) {
  this.chunks.push(chunk);
};
PakoDeflate.prototype.onEnd = function (err) {
  if (err === PAKO_DEFLATE_Z_OK) {
    this.result = pakoCommon.flattenChunks(this.chunks);
  }
  this.chunks = [];
  this.err = err;
  this.msg = this.strm.msg;
};
function pakoDeflateBuffer(input, options) {
  let pakoDeflate = new PakoDeflate(options);
  pakoDeflate.push(input, true);
  if (pakoDeflate.err) throw pakoDeflate.msg || messages[pakoDeflate.err];
  return pakoDeflate.result;
}
__name(pakoDeflateBuffer, "deflate$1");
function pakoDeflateRaw(input, options) {
  options = options || {};
  options.raw = true;
  return pakoDeflateBuffer(input, options);
}
__name(pakoDeflateRaw, "deflateRaw$1");
function pakoGzip(input, options) {
  options = options || {};
  options.gzip = true;
  return pakoDeflateBuffer(input, options);
}
__name(pakoGzip, "gzip$1");
