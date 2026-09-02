export type ToastTone = "ok" | "warn" | "err" | "info";
export interface ToastItem {
  id: number;
  text: string;
  tone: ToastTone;
}

type Listener = (items: ToastItem[]) => void;

let items: ToastItem[] = [];
let seq = 0;
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((l) => l([...items]));
}

export function toast(text: string, tone: ToastTone = "info") {
  const id = ++seq;
  items = [...items.slice(-3), { id, text, tone }];
  emit();
  window.setTimeout(() => {
    items = items.filter((t) => t.id !== id);
    emit();
  }, 3600);
}

export function subscribeToasts(l: Listener) {
  listeners.add(l);
  l([...items]);
  return () => {
    listeners.delete(l);
  };
}
