import { useContext } from 'react';
import { PublicDataContext } from './public-data-context.js';
export function usePublicData() {
  return useContext(PublicDataContext);
}
// Homepage copy uses plain text, never injected HTML. Admin can edit each key.
export function useSection(key) {
  const {
    sections
  } = usePublicData();
  const content = sections[key] || {};
  return {
    content,
    copy: (name, fallback) => content[name] ?? fallback
  };
}
