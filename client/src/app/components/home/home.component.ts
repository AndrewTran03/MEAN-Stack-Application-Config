import { Component, computed, effect, OnDestroy, signal } from "@angular/core";
import { MatCardModule } from "@angular/material/card";
import { MatGridListModule } from "@angular/material/grid-list";
import { Router } from "@angular/router";
import { Subscription } from "rxjs";

import { LoggerService } from "../../shared/logging/logging.service";
import { LogField } from "../../shared/logging/logging.types";
import { AlienService } from "../../shared/services/alien.service";
import { Alien, GenericUser } from "../../shared/types";
import { CardComponent } from "../card/card.component";
import { BlogPostCard } from "../card/card.types";
import content from "../card/card-data.json";
import { FooterComponent } from "../footer/footer.component";
import { HeaderComponent } from "../header/header.component";

@Component({
  selector: "app-home",
  standalone: true,
  imports: [
    MatCardModule,
    MatGridListModule,
    CardComponent,
    HeaderComponent,
    FooterComponent
  ],
  templateUrl: "./home.component.html",
  styleUrl: "./home.component.css"
})
export class HomeComponent implements OnDestroy {
  private readonly subscriptions: Subscription[] = [];

  protected readonly aliens = signal<Alien[]>([]);
  protected readonly blogData = signal<BlogPostCard[]>(content);
  protected readonly counter = signal(0);
  protected readonly computedVal = computed(() => this.counter() + 10);

  protected readonly users = signal<GenericUser[]>([
    { id: 1, fName: "Andrew" },
    { id: 2, fName: "Anderson" },
    { id: 3, fName: "Emily " }
  ]);

  constructor(
    private readonly router: Router,
    private readonly alienService: AlienService,
    private readonly loggerService: LoggerService
  ) {
    effect(() => {
      this.loggerService.debug(
        "Counter updated",
        LogField.int("counter", this.counter())
      );
    });

    effect(() => {
      this.loggerService.debug(
        "Aliens updated",
        LogField.int("count", this.aliens().length)
      );
    });

    effect(() => {
      this.loggerService.debug(
        "Blog data loaded",
        LogField.int("count", this.blogData().length)
      );
    });

    this.getAlienData();
  }

  public ngOnDestroy() {
    for (const subscription of this.subscriptions) {
      subscription.unsubscribe();
    }
  }

  protected incrementCounter() {
    this.counter.update((prev) => prev + 1);
  }

  protected decrementCounter() {
    this.counter.update((prev) => {
      const newVal = prev - 1;
      this.loggerService.debug(
        "Decrement counter",
        LogField.int("val", newVal)
      );
      if (newVal < 0) {
        this.loggerService.warn(
          "New value is negative. Please do not go further negative!"
        );
      }

      return newVal <= 0 ? 0 : newVal;
    });
  }

  protected setStaticDefaultCounter() {
    this.counter.set(0);
  }

  protected getAlienData() {
    const sub = this.alienService.getAliens().subscribe({
      next: (data: Alien[]) => {
        this.aliens.update((prevAliens) =>
          data.length !== 0 ? data : prevAliens
        );
      },
      error: (error: unknown) => {
        const err = error instanceof Error ? error : new Error(String(error));
        this.loggerService.error("Failed to fetch aliens", LogField.error(err));
      }
    });
    this.subscriptions.push(sub);
  }

  protected navigate(e: Event) {
    this.loggerService.debug("Navigate event", LogField.string("type", e.type));
    this.router.navigateByUrl("/footer");
  }
}
