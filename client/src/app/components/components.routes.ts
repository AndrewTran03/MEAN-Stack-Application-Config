import { Routes } from "@angular/router";

export const ComponentsRoutes: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./home/home.component").then((c) => c.HomeComponent)
  }
];
