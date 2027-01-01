import { MatDialogConfig } from "@angular/material/dialog";

export type MatDialogStyleConfig = Partial<
  Pick<
    MatDialogConfig,
    | "width"
    | "height"
    | "minWidth"
    | "minHeight"
    | "maxWidth"
    | "maxHeight"
    | "panelClass"
    | "backdropClass"
    | "position"
  >
>;

export const matDialogStyleProperties: MatDialogStyleConfig = {
  width: "500px"
};
