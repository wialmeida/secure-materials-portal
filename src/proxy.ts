export { auth as proxy } from "@/auth";

export const config = {
  // Exclui internals do Next e arquivos estáticos servidos de /public
  // (ex.: /logos/*.png) — sem isso, o otimizador de imagem do Next faz uma
  // requisição interna sem cookie de sessão, é redirecionado para /login e
  // falha com "isn't a valid image".
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
