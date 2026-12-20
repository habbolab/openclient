var GZheaderExport = GZheader;
var inflateObjectToString = Object.prototype.toString;
var {
  Z_NO_FLUSH: rvt,
  Z_FINISH: ivt,
  Z_OK: hre,
  Z_STREAM_END: IYe,
  Z_NEED_DICT: xYe,
  Z_STREAM_ERROR: avt,
  Z_DATA_ERROR: oft,
  Z_MEM_ERROR: nvt,
} = pakoZlibConstants;
function PakoInflateStream(i) {
  this.options = pakoCommon.assign({ chunkSize: 1024 * 64, windowBits: 15, to: "" }, i || {});
  let options = this.options;
  if (options.raw && options.windowBits >= 0 && options.windowBits < 16) {
    options.windowBits = -options.windowBits;
    if (options.windowBits === 0) {
      options.windowBits = -15;
    }
  }
  if (options.windowBits >= 0 && options.windowBits < 16 && !(i && i.windowBits)) {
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
  let t = inflate_1.inflateInit2(this.strm, options.windowBits);
  if (t !== hre) throw new Error(messages[t]);
  this.header = new GZheaderExport();
  inflate_1.inflateGetHeader(this.strm, this.header);
  if (
    options.dictionary &&
    (typeof options.dictionary == "string"
      ? (options.dictionary = pakoStrings.string2buf(options.dictionary))
      : inflateObjectToString.call(options.dictionary) === "[object ArrayBuffer]" &&
        (options.dictionary = new Uint8Array(options.dictionary)),
    options.raw && ((t = inflate_1.inflateSetDictionary(this.strm, options.dictionary)), t !== hre))
  )
    throw new Error(messages[t]);
}
__name(PakoInflateStream, "Inflate$1");
PakoInflateStream.prototype.push = function (i, e) {
  let strm = this.strm;
  let chunkSize = this.options.chunkSize;
  let dictionary = this.options.dictionary;
  let s;
  let o;
  let d;
  if (this.ended) return false;
  for (
    e === ~~e ? (o = e) : (o = e === true ? ivt : rvt),
      inflateObjectToString.call(i) === "[object ArrayBuffer]" ? (strm.input = new Uint8Array(i)) : (strm.input = i),
      strm.next_in = 0,
      strm.avail_in = strm.input.length;
    ;
  ) {
    for (
      strm.avail_out === 0 &&
        ((strm.output = new Uint8Array(chunkSize)), (strm.next_out = 0), (strm.avail_out = chunkSize)),
        s = inflate_1.inflate(strm, o),
        s === xYe &&
          dictionary &&
          ((s = inflate_1.inflateSetDictionary(strm, dictionary)),
          s === hre ? (s = inflate_1.inflate(strm, o)) : s === oft && (s = xYe));
      strm.avail_in > 0 && s === IYe && strm.state.wrap > 0 && i[strm.next_in] !== 0;
    ) {
      inflate_1.inflateReset(strm);
      s = inflate_1.inflate(strm, o);
    }
    switch (s) {
      case avt:
      case oft:
      case xYe:
      case nvt:
        this.onEnd(s);
        this.ended = true;
        return false;
    }
    d = strm.avail_out;
    if (strm.next_out && (strm.avail_out === 0 || s === IYe))
      if (this.options.to === "string") {
        let c = pakoStrings.utf8border(strm.output, strm.next_out);
        let f = strm.next_out - c;
        let l = pakoStrings.buf2string(strm.output, c);
        strm.next_out = f;
        strm.avail_out = chunkSize - f;
        if (f) {
          strm.output.set(strm.output.subarray(c, c + f), 0);
        }
        this.onData(l);
      } else this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
    if (!(s === hre && d === 0)) {
      if (s === IYe) {
        s = inflate_1.inflateEnd(this.strm);
        this.onEnd(s);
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
  if (err === hre) {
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
function pakoInflateBuffer(i, e) {
  let pakoInflateStream = new PakoInflateStream(e);
  pakoInflateStream.push(i);
  if (pakoInflateStream.err) throw pakoInflateStream.msg || messages[pakoInflateStream.err];
  return pakoInflateStream.result;
}
__name(pakoInflateBuffer, "inflate$1");
function pakoInflateRaw(i, e) {
  e = e || {};
  e.raw = true;
  return pakoInflateBuffer(i, e);
}
__name(pakoInflateRaw, "inflateRaw$1");
