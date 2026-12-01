function generateArraySyncWGSL(i, e) {
  let { size: t, align: r } = wgslAlignSizeData[i.data.type];
  let a = (Math.max(t, r) - t) / 4;
  let s = i.data.type.indexOf("i32") >= 0 ? "dataInt32" : "data";
  return `
         v = uv.${i.data.name};
         ${e !== 0 ? `offset += ${e};` : ""}

         arrayOffset = offset;

         t = 0;

         for(var i=0; i < ${i.data.size}; i++)
         {
             for(var j = 0; j < ${t / 4}; j++)
             {
                 ${s}[arrayOffset++] = v[t++];
             }
             ${a !== 0 ? `arrayOffset += ${a};` : ""}
         }
     `;
}
var initGenerateArraySyncWGSL = __esm(() => {
  "use strict";

  initCreateUboElementsWGSL();
  __name(generateArraySyncWGSL, "generateArraySyncWGSL");
});
