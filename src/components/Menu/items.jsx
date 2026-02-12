
import DashboardIcon from "@mui/icons-material/Dashboard";
import CollectionsIcon from "@mui/icons-material/Collections";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import LockIcon from "@mui/icons-material/Lock";
import EmailIcon from "@mui/icons-material/Email";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import DeleteIcon from "@mui/icons-material/Delete";
export const menuItems = [
  {
    id: 1,
    name: "Dashboard",
    href: "/resume",
    icon: DashboardIcon,
  },
  {
    id: 3,
    name: "Galeria",
    href: "/my-gallery",
    icon: CollectionsIcon,
  },
  {
    id: 4,
    name: "Kartoteka",
    href: "/personal-data",
    icon: PersonIcon,

  },
  // {
  //   id: 10,
  //   name: "Konto",
  //   href: "#",
  //   icon: SettingsIcon,
  //   submenu: [
  //     {
  //       id: 1,
  //       name: "Zmień hasło",
  //       href: "/change-password",
  //       icon: LockIcon,
  //     },
  //     {
  //       id: 2,
  //       name: "Zmień adres email",
  //       href: "/reset-email",
  //       icon: EmailIcon,
  //     },
  //     {
  //       id: 3,
  //       name: "Zmień Avatar",
  //       href: "/change-avatar",
  //       icon: AccountCircleIcon,
  //     },
  //     {
  //       id: 19,
  //       name: "Usuń konto",
  //       href: "/remove-account",
  //       icon: DeleteIcon,
  //     },
  //   ],
  // },
];
