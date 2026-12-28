import { createRootRoute, Link, Outlet } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: Outlet,
  notFoundComponent: () => (
    <div className="p-8 text-center">
      <p className="text-xl font-medium">Página não encontrada</p>
      <Link to="/" className="mt-4 inline-block underline">Voltar ao início</Link>
    </div>
  ),
});
