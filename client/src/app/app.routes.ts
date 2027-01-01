import { Routes } from "@angular/router";

export const routes: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./components/header/header.component").then(
        (m) => m.HeaderComponent
      )
  },
  {
    path: "footer",
    loadComponent: () =>
      import("./components/footer/footer.component").then(
        (m) => m.FooterComponent
      )
  }
];
