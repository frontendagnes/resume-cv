import { forwardRef } from "react";
import { CLOSE_DIALOG } from "../../state/actionTypes";
import { useStateValue } from "../../state/StateProvider";
//mui
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import Slide from "@mui/material/Slide";

const Transition = forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function AlertDialogSlide() {
  const [{ dialog }, dispatch] = useStateValue();

  const handleClose = () => {
    dispatch({ type: CLOSE_DIALOG });
  };

  return (
    <Dialog
      open={dialog.open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      aria-describedby="alert-dialog-slide-description"
      // Stylizacja kontenera Dialogu
      PaperProps={{
        sx: {
          borderRadius: "var(--radius)",
          padding: "10px",
          backgroundColor: "var(--white)",
          boxShadow: "var(--shadow-lg)",
          border: "1px solid var(--border-light)",
        },
      }}
    >
      <DialogTitle
        sx={{
          color: "var(--primary)",
          fontWeight: 700,
          fontSize: "1.25rem",
        }}
      >
        {dialog.title}
      </DialogTitle>

      <DialogContent>
        <DialogContentText
          id="alert-dialog-slide-description"
          sx={{ color: "var(--text-muted)", fontSize: "0.95rem" }}
        >
          {dialog.content}
        </DialogContentText>
      </DialogContent>

      <DialogActions sx={{ padding: "16px 24px" }}>
        {/* Przycisk NIE - styl typu outline */}
        <Button
          onClick={handleClose}
          sx={{
            color: "var(--text-muted)",
            textTransform: "none",
            fontWeight: 600,
            "&:hover": {
              backgroundColor: "var(--primary-light)",
              color: "var(--primary)",
            },
          }}
        >
          Nie
        </Button>

        {/* Przycisk TAK - główny akcent aplikacji */}
        <Button
          onClick={dialog.actions}
          variant="contained"
          sx={{
            backgroundColor: "var(--primary)",
            color: "var(--white)",
            textTransform: "none",
            fontWeight: 600,
            borderRadius: "var(--radius)",
            padding: "6px 20px",
            boxShadow: "none",
            "&:hover": {
              backgroundColor: "var(--primary-hover)",
              boxShadow: "var(--shadow-sm)",
            },
          }}
        >
          Tak
        </Button>
      </DialogActions>
    </Dialog>
  );
}
