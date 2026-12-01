var FileReference = class extends EventDispatcher {
  static {
    __name(this, "FileReference");
  }
  save(e, t = "") {
    let r = Uint8Array.from(e.toUint8Array());
    if (globalThis.__flashSaveFile != null) {
      this.dispatchSaveResult(globalThis.__flashSaveFile(r, t));
      return;
    }
    if (typeof window < "u" && window.showSaveFilePicker != null) {
      this.dispatchSaveResult(
        window.showSaveFilePicker({ suggestedName: t }).then(async (o) => {
          let d = await o.createWritable();
          try {
            await d.write(r);
            await d.close();
          } catch (c) {
            throw (await d.abort(), c);
          }
          return true;
        }),
      );
      return;
    }
    if (typeof document > "u") throw new Error("File saving requires a browser or native host.");
    let a = URL.createObjectURL(new Blob([r], { type: "application/octet-stream" }));
    let s = document.createElement("a");
    s.href = a;
    s.download = t;
    s.hidden = true;
    document.body.appendChild(s);
    try {
      s.click();
    } finally {
      s.remove();
      setTimeout(() => URL.revokeObjectURL(a), 0);
    }
  }
  dispatchSaveResult(e) {
    e.then(
      (t) => this.dispatchEvent(new FlashEvent(t ? FlashEvent.COMPLETE : FlashEvent.CANCEL)),
      (t) => {
        if (t instanceof DOMException && t.name === "AbortError") {
          this.dispatchEvent(new FlashEvent(FlashEvent.CANCEL));
        } else {
          this.dispatchEvent(
            new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, t instanceof Error ? t.message : String(t)),
          );
        }
      },
    );
  }
};
