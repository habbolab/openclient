var zstream = ZStream;
var deflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: ngt,
  Z_SYNC_FLUSH: sgt,
  Z_FULL_FLUSH: ogt,
  Z_FINISH: dgt,
  Z_OK: $ce,
  Z_STREAM_END: cgt,
  Z_DEFAULT_COMPRESSION: fgt,
  Z_DEFAULT_STRATEGY: lgt,
  Z_DEFLATED: bgt,
} = pakoZlibConstants;
function PakoDeflate(i) {
  this.options = pakoCommon.assign(
    { level: fgt, method: bgt, chunkSize: 16384, windowBits: 15, memLevel: 8, strategy: lgt },
    i || {},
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
  let t = ___J.deflateInit2(
    this.strm,
    options.level,
    options.method,
    options.windowBits,
    options.memLevel,
    options.strategy,
  );
  if (t !== $ce) throw new Error(messages[t]);
  if (options.header) {
    ___J.deflateSetHeader(this.strm, options.header);
  }
  if (options.dictionary) {
    let r;
    if (typeof options.dictionary == "string") {
      r = pakoStrings.string2buf(options.dictionary);
    } else {
      if (deflateObjectToString.call(options.dictionary) === "[object ArrayBuffer]") {
        r = new Uint8Array(options.dictionary);
      } else {
        r = options.dictionary;
      }
    }
    t = ___J.deflateSetDictionary(this.strm, r);
    if (t !== $ce) throw new Error(messages[t]);
    this._dict_set = true;
  }
}
__name(PakoDeflate, "Deflate$1");
PakoDeflate.prototype.push = function (i, e) {
  let strm = this.strm;
  let chunkSize = this.options.chunkSize;
  let a;
  let s;
  if (this.ended) return false;
  for (
    e === ~~e ? (s = e) : (s = e === true ? dgt : ngt),
      typeof i == "string"
        ? (strm.input = pakoStrings.string2buf(i))
        : deflateObjectToString.call(i) === "[object ArrayBuffer]"
          ? (strm.input = new Uint8Array(i))
          : (strm.input = i),
      strm.next_in = 0,
      strm.avail_in = strm.input.length;
    ;
  ) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }
    if ((s === sgt || s === ogt) && strm.avail_out <= 6) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }
    a = ___J.deflate(strm, s);
    if (a === cgt) {
      if (strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
      }
      a = ___J.deflateEnd(this.strm);
      this.onEnd(a);
      this.ended = true;
      return a === $ce;
    }
    if (strm.avail_out === 0) {
      this.onData(strm.output);
      continue;
    }
    if (s > 0 && strm.next_out > 0) {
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
  if (err === $ce) {
    this.result = pakoCommon.flattenChunks(this.chunks);
  }
  this.chunks = [];
  this.err = err;
  this.msg = this.strm.msg;
};
function pakoDeflateBuffer(i, e) {
  let pakoDeflate = new PakoDeflate(e);
  pakoDeflate.push(i, true);
  if (pakoDeflate.err) throw pakoDeflate.msg || messages[pakoDeflate.err];
  return pakoDeflate.result;
}
__name(pakoDeflateBuffer, "deflate$1");
function pakoDeflateRaw(i, e) {
  e = e || {};
  e.raw = true;
  return pakoDeflateBuffer(i, e);
}
__name(pakoDeflateRaw, "deflateRaw$1");
function pakoGzip(i, e) {
  e = e || {};
  e.gzip = true;
  return pakoDeflateBuffer(i, e);
}
__name(pakoGzip, "gzip$1");
