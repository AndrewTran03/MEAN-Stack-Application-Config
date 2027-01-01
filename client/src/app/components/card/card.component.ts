import { Component, Input } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { Router } from "@angular/router";

import { LoggerService } from "../../shared/logging/logging.service";
import { LogField } from "../../shared/logging/logging.types";
import { BlogPostCard } from "./card.types";

@Component({
  selector: "app-card",
  standalone: true,
  imports: [MatCardModule],
  templateUrl: "./card.component.html",
  styleUrl: "./card.component.css"
})
export class CardComponent {
  @Input()
  public data!: BlogPostCard;

  constructor(
    private readonly router: Router,
    private readonly loggerService: LoggerService
  ) {}

  public fn(options: { activate: boolean; canBeActivate: boolean }) {
    this.loggerService.debug(
      "Card options",
      LogField.object("options", options)
    );
  }

  public navigate(e: MouseEvent) {
    this.loggerService.debug(
      "Card click event",
      LogField.string("type", e.type)
    );
    this.router.navigateByUrl("/footer");
  }
}
