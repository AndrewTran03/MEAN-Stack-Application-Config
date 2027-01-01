import { inject, Injectable } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";

import {
  ErrorModalComponent,
  ErrorModalData
} from "../../components/error-modal/error-modal.component";
import { matDialogStyleProperties } from "../utils/dialog-properties.types";

@Injectable({
  providedIn: "root"
})
export class DisplayService {
  private readonly dialog = inject(MatDialog);

  public showErrorModal(message: string, title = "Error") {
    const errorModalData: ErrorModalData = {
      title,
      message
    };

    return this.dialog.open<ErrorModalComponent, ErrorModalData>(
      ErrorModalComponent,
      {
        disableClose: true,
        ...matDialogStyleProperties,
        data: {
          ...errorModalData
        }
      }
    );
  }
}
