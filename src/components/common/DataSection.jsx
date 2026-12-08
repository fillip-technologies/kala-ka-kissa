import { usePublicData } from '../../context/usePublicData.js';
// Mount a media section only when it has published records. Other sections keep their place.
export default function DataSection({
  resource,
  children
}) {
  const data = usePublicData();
  return data[resource]?.length ? children : null;
}
