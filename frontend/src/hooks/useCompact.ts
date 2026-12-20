import { useSyncExternalStore } from "react";

// Та же граница, что $bp-lg в стилях: уже неё — телефонный вид админки.
const QUERY = "(max-width: 1023.98px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/** true на телефоне и планшете: вместо широких карточек — короткий список и окна. */
export const useCompact = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
