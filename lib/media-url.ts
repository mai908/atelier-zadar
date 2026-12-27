export function mediaUrl(assetPath: string): string {
  return `/${assetPath.split("/").map(encodeURIComponent).join("/")}`;
}
