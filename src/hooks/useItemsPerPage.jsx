import {useState, useEffect} from 'react'

function useItemsPerPage() {
    const [itemsPerPage, setItemsPerPage] = useState(8);

    useEffect(() => {
      const updateLimit = () => {
        const width = window.innerWidth;

        if (width <= 480) return setItemsPerPage(4);
        if (width <= 768) return setItemsPerPage(4);
        if (width <= 1024) return setItemsPerPage(6);
        return setItemsPerPage(8);
      };

      updateLimit();

      const handleResize = () => {
        requestAnimationFrame(updateLimit);
      };

      window.addEventListener("resize", handleResize);

      return () => window.removeEventListener("resize", handleResize);
    }, []);

  return itemsPerPage
}

export default useItemsPerPage