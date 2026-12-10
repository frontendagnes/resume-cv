import "./GalleryList.css";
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
  deletingImageId,
}) {
  const itemsPerPage = useItemsPerPage();
  const { currentPage, currentPageData, totalPages, handlePageChange } =
    usePagination(images, itemsPerPage);

  return (
    <>
      <OfflineAlert />
      {images.length > 0 && <h3>Twoje zapisane zdjęcia</h3>}
      <div key={currentPage} className="gallery__grid gallery__grid--animated">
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
              deletingImageId={deletingImageId}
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
