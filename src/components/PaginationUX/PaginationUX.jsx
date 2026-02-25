import { Pagination, Stack } from "@mui/material";
const stylePagination = {
  "& .MuiPagination-ul": {
    // display: "flex",
    // flexDirection: "row",
    // justifyContent: "center", // To wyśrodkuje przyciski w poziomie
    // flexWrap: "nowrap",
    gap: "4px",
     // margin: "0 auto", // Dodatkowe zabezpieczenie środkowania
    // padding: 0,
    // listStyle: "none",
  },
  // 1. Styl wszystkich przycisków
  "& .MuiPaginationItem-root": {
    color: "var(--text-main)",
    borderColor: "var(--border-light)", // Kolor ramki nieaktywnych
    transition: "all 0.3s ease-in-out",
    "&:hover": {
      backgroundColor: "var(--primary-light)",
      borderColor: "var(--primary-hover)",
    },
  },
  // 2. Styl wybranej strony (Selected)
  "& .Mui-selected": {
    backgroundColor: "var(--primary) !important", // Wymuszamy wypełnienie
    color: "var(--white) !important", // Biały tekst
    borderColor: "var(--primary) !important", // Ramka w kolorze tła
    "&:hover": {
      backgroundColor: "var(--primary-dark) !important",
    },
  },
  // 3. Kolor ikon (strzałek)
  "& .MuiPaginationItem-icon": {
    color: "var(--primary)",
    transition: "color 0.3s ease",
  },
};
function PaginationUX({
  totalPages,
  currentPage,
  handlePageChange,
  className,
  size,
}) {
  return (
    <>
      {totalPages > 1 && (
        <Stack
          alignItems="center"
          mt={4}
          sx={{ overflowX: "auto", width: "100%" }}
          className={className}
        >
          <Pagination
            variant="outlined"
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            size={size}
            showFirstButton
            showLastButton
            sx={stylePagination}
          />
        </Stack>
      )}
    </>
  );
}

export default PaginationUX;
