import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "components",
    loadChildren: () =>
      import("./components/components.routes").then((m) => m.ComponentsRoutes)
  }
];
