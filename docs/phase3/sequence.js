// 재생 시간은 검토용이다. 피해, 이동, 투사체를 발생시키지 않는다.
function assembleMotion(book, keys, continuous = false) {
  const frames = [];
  const contacts = [];
  let duration = 0;
  for (const key of keys) {
    const m = book.motions[key] || book.variants[key];
    if (!m || !book.sources[m.source]) throw Error('등록되지 않은 동작 ' + key);
    const src = book.sources[m.source];
    const previous = frames.at(-1);
    const shared = previous && previous.id === src.ids[m.first];
    const adjacent = previous && previous.source === m.source && previous.index + 1 === m.first;
    if (previous && !shared && !adjacent && !(continuous && m.after === previous.key)) throw Error('연결 자세 필요 ' + key);
    for (let i = m.first; i <= m.last; i++) {
      const hold = src.ms[i], id = src.ids[i];
      if (!(hold > 0) || !book.frames[id]) throw Error(key + ' 장 누락 ' + i);
      const contact = i === m.contact || !!m.contacts?.includes(i);
      if (shared && i === m.first) {
        if (contact && !previous.contact) {
          previous.contact = true;
          contacts.push(previous.start);
        }
        continue;
      }
      if (contact) contacts.push(duration);
      frames.push({key, id, source:m.source, index:i, start:duration, hold, contact, x:src.previewX?.[i] || 0});
      duration += hold;
    }
  }
  if (!frames.length) throw Error('빈 재생 목록');
  return {frames, duration, contacts};
}

function motionAt(clip, ms) {
  const i = clip.frames.findIndex(f => ms < f.start + f.hold);
  return i < 0 ? clip.frames.length - 1 : i;
}
