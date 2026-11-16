/** biome-ignore-all assist/source/organizeImports: <explanation> */
import usePagination from "../../hooks/usePagination";
import useItemsPerPage from "../../hooks/useItemsPerPage";
//components
import ImageItem from "./ImageItem";
import EmptyContainer from "./EmptyContainer";
import PaginationUX from "../PaginationUX/PaginationUX";
import OfflineAlert from "../OfflineAlert/OfflineAlert";
function GalleryList({
  images,
  handleDelete,
  isSelect,
  selectImage,
  selectedImageId,
  defaultImageId,
}) {
  const itemsPerPage = useItemsPerPage();

  const { currentPage, currentPageData, totalPages, handlePageChange } =
    usePagination(images, itemsPerPage);

  return (
    <>
      <OfflineAlert />
      {images.length > 0 && <h3>Twoje zapisane zdjęcia</h3>}
      <div className="gallery__grid">
        {images.length > 0 ? (
          currentPageData.map((image) => (
            <ImageItem
              key={image.id}
              image={image}
              handleDelete={handleDelete}
              isSelect={isSelect}
              selectImage={selectImage}
              isSelected={image.id === selectedImageId}
              isDefault={image.id === defaultImageId}
            />
          ))
        ) : (
          <EmptyContainer />
        )}
      </div>
      <PaginationUX
        totalPages={totalPages}
        currentPage={currentPage}
        handlePageChange={handlePageChange}
        size="medium"
      />
    </>
  );
}

export default GalleryList;
