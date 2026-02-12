import LockIcon from "@mui/icons-material/Lock";
import EmailIcon from "@mui/icons-material/Email";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DeleteIcon from "@mui/icons-material/Delete";

export const accountMenuItems = [
  { id: "pass", name: "Zmień hasło", href: "/change-password", icon: LockIcon },
  { id: "mail", name: "Zmień email", href: "/reset-email", icon: EmailIcon },
  {
    id: "av",
    name: "Zmień Avatar",
    href: "/change-avatar",
    icon: AccountCircleIcon,
  },
  {
    id: "del",
    name: "Usuń konto",
    href: "/remove-account",
    icon: DeleteIcon,
    danger: true,
  },
];
