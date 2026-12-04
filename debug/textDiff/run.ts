import * as Y from "yjs";
import { applyTextDiff } from "../../backend/yjs/applyTextDiff.ts";

const doc = new Y.Doc();
const ytext = doc.getText("codemirror");
//original
ytext.insert(0, "[[cat]]    coisass mano      coisass");
//mudanca
//
//
//│ abcde → abXde
applyTextDiff(ytext, "[[cat]]alguma ", () => {});
