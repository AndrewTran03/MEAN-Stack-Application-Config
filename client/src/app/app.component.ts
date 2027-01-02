import { Component } from "@angular/core";
import { MatAnchor } from "@angular/material/button";
import { RouterLinkWithHref, RouterOutlet } from "@angular/router";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, MatAnchor, RouterLinkWithHref],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css"
})
export class AppComponent {
  protected readonly title: string = "MEAN-Stack-Project-Frontend";
}
