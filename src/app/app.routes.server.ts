import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // These routes depend on an ID at runtime, so they must not be prerendered
  // during the build without a finite list of IDs.
  { path: 'p-details/:id', renderMode: RenderMode.Server },
  { path: 'c-details/:id', renderMode: RenderMode.Server },
  { path: 'payment/:id', renderMode: RenderMode.Server },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
