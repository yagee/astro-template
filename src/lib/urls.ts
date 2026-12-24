const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");

export function withBase(path: string) {
  if (URL.canParse(path) || path.startsWith("//") || path.startsWith(base)) {
    return path;
  }
  return `${base}${path.replace(/^\/+/, "")}`;
}
