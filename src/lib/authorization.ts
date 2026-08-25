const PUBLIC_PATH_PREFIXES = ["/login", "/register", "/sso", "/api/auth"];

/**
 * Rotas acessíveis sem sessão ativa — todo o resto exige autenticação
 * (aplicado pelo proxy em `src/proxy.ts` via `src/auth.ts`).
 */
export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function resolveAuthorization(pathname: string, hasUser: boolean): boolean {
  return isPublicPath(pathname) || hasUser;
}
