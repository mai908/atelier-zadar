/** Adresse publique d'un média. */
export const mediaUrl = (assetPath) => `/${assetPath.split("/").map(encodeURIComponent).join("/")}`;
