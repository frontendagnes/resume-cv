import { useCallback } from "react";
import { useStateValue } from "../../state/StateProvider";
import {ALERT_ERROR, SET_GLOBAL_LOADING, UNSET_GLOBAL_LOADING} from "../../state/actionTypes"
export function useHelpers(setLoading) {
  const [, dispatch] = useStateValue();

  const handleFirestoreError = useCallback(
    (error) => {
      dispatch({ type: ALERT_ERROR, item: error.message });
    },
    [dispatch]
  );
  const handleFirestoreLoadingSet = useCallback(() => {
    dispatch({ type: SET_GLOBAL_LOADING });
    setLoading(true);
  }, [dispatch, setLoading]);

  const handleFirestoreLoadingUnset = useCallback(() => {
    dispatch({ type: UNSET_GLOBAL_LOADING });
    setLoading(false);
  }, [dispatch, setLoading]);

  return {
    handleFirestoreError,
    handleFirestoreLoadingSet,
    handleFirestoreLoadingUnset,
  };
}
