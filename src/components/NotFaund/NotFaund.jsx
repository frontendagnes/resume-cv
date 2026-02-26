import { useMemo } from "react";
import {
  notFoundContainer,
  notFoundImage,
  notFoundLogo,
  notFoundStyles,
  notFoundButton,
  notFoundTypographyBody1,
  notFoundSvgWrapper,
  notFoundTypographyH4,
} from "./NotFaund.style";

import { useNavigate } from "react-router-dom";
import { errorContent } from "./errorContenet";

//mui
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { Box, Typography, Container } from "@mui/material";
//components
import Logo from "../Logo/Logo";
import ButtonApp from "../ButtonApp/ButtonApp";
import SvgIcon from "./SvgIcon";
function NotFound() {
  const navigate = useNavigate();

  const content = useMemo(() => {
    return errorContent[Math.floor(Math.random() * errorContent.length)];
  }, []);

  return (
    <Box sx={notFoundStyles}>
      <Box sx={notFoundLogo}>
        <Logo position="static" width="170px" />
      </Box>
      <Container maxWidth="md">
        <Box sx={notFoundContainer}>
          <Box sx={notFoundImage}>
            <ErrorOutlineIcon fontSize="inherit" />
          </Box>

          <Box sx={notFoundSvgWrapper}>
            <SvgIcon />
          </Box>

          <Typography variant="h4" sx={notFoundTypographyH4}>
            {content.title}
          </Typography>

          <Typography variant="body1" sx={notFoundTypographyBody1}>
            {content.desc}
          </Typography>

          <ButtonApp
            onClick={() => navigate("/")}
            text="Wróć do Panelu CV"
            style={notFoundButton}
          />
        </Box>
      </Container>
    </Box>
  );
}

export default NotFound;
