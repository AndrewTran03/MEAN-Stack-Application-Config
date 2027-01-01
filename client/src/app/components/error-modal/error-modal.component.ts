import { Component, inject } from "@angular/core";
import { MatButtonModule } from "@angular/material/button";
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from "@angular/material/dialog";
import { MatIconModule } from "@angular/material/icon";

export type ErrorModalData = {
  title?: string;
  message: string;
};

@Component({
  selector: "app-error-modal",
  standalone: true,
  imports: [MatButtonModule, MatDialogModule, MatIconModule],
  templateUrl: "./error-modal.component.html",
  styleUrl: "./error-modal.component.css"
})
export class ErrorModalComponent {
  protected readonly data = inject<ErrorModalData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject(MatDialogRef<ErrorModalComponent>);

  protected handleClose() {
    this.dialogRef.close();
  }
}
