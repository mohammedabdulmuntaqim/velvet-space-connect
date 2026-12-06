// Adds Cloudinary settings into an image URL:
//   f_auto     = newest format the browser supports (AVIF or WebP)
//   q_auto:good = smart quality: looks the same, far fewer MBs
//   w_...      = size we need, never enlarged (c_limit)
export function imgUrl(url, width) {
  if (!url || !url.includes('/image/upload/')) return url
  const settings = ['f_auto', 'q_auto:good']
  if (width) settings.push(`w_${width}`, 'c_limit')
  return url.replace('/image/upload/', `/image/upload/${settings.join(',')}/`)
}

// Several sizes of one image. The browser downloads only the one it needs.
export function imgSrcSet(url, widths) {
  if (!url) return undefined
  return widths.map((w) => `${imgUrl(url, w)} ${w}w`).join(', ')
}