let draft = null;

export function readDraft() {
  return draft;
}

export function writeDraft(text, time, id = crypto.randomUUID()) {
  if (!text.trim()) throw Error("Enter a meal description first.");
  draft = { text, time, id };
  return draft;
}

export function clearDraft(id) {
  if (draft?.id === id) draft = null;
}
