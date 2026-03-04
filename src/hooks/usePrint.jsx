
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";


function usePrint(titlePrefix = "") {
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${titlePrefix}`,
  });

  return { printRef, handlePrint };
}

export default usePrint;
