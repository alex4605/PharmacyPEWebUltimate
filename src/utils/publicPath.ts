/**
 * 依 Vite BASE_URL 組合 public/ 目錄下的靜態資源路徑，
 * 確保部署於根路徑或子路徑（如 GitHub Pages）皆能正確載入。
 */
export function publicPath(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}
