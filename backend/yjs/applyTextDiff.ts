import * as Y from "yjs";
//TODO: add support fot UTF-16 because YJS uses it
const returnSegmented = (text: string) => [...new Intl.Segmenter().segment(text)].map((x) => x.segment);
export function applyTextDiff(ytext: Y.Text, next: string, applyStateUpdate: any): void {
  let currentSegmented = returnSegmented(ytext.toString());
  let nextSegmeted = returnSegmented(next);
  let beforeMiddle = [];
  let afterMiddle = [];
  let result = [];
  let b = 0;
  let captureBefore = false;
  for (let a = 0; a < currentSegmented.length; a++) {
    if (currentSegmented[a] != nextSegmeted[b]) {
      if (currentSegmented[a].match(/\s+/g)) {
        while (true) {
          beforeMiddle.push(nextSegmeted[b]);
          b++;
          if (nextSegmeted[b].match(/\s+/g)) {
            break;
          }
        }
      }
      if (captureBefore) {
        break;
      }
      beforeMiddle.push(nextSegmeted[b]);
      b++;
    } else if (currentSegmented[a] == nextSegmeted[b]) {
      captureBefore = true;

      beforeMiddle.push(nextSegmeted[b]);
      b++;
    }
  }
  console.log(beforeMiddle);
  while (b < nextSegmeted.length - 1) {
    afterMiddle.push(nextSegmeted[b]);
    b++;
  }
  result = [...beforeMiddle, ...afterMiddle];
  console.log(result.join(""));

  // ytext.doc.transact(() => {
  //   ytext.delete(before, sizeToDelete);
  //   ytext.insert(before, nextSegmeted.slice(sizeToDelete).join(""));
  // });
  console.log(ytext.toString());
  applyStateUpdate();
  return;
}
