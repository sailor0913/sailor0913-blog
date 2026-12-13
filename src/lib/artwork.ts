// An optional smaller image mirrors the path under public/images/ for lists and stamps.
const previews = import.meta.glob<string>('../previews/**/*.webp', {
  eager: true, import: 'default', query: '?url',
});

export function previewUrl(image?: string) {
  if (!image) return;
  return previews[image.replace(/^\/images\//, '../previews/')] ?? image;
}
