window.LK_PROFILE_IMAGES = new Set([
  'LK-0003', 'LK-0005', 'LK-0006', 'LK-0009', 'LK-0015', 'LK-0016',
  'LK-0018', 'LK-0032', 'LK-0046', 'LK-0053', 'LK-0062', 'LK-0064', 'LK-0065',
  'LK-0079', 'LK-0080', 'LK-0081', 'LK-0084', 'LK-0085', 'LK-0086',
  'LK-0087', 'LK-0088', 'LK-0089', 'LK-0090', 'LK-0092', 'LK-0094', 'LK-0152'
]);
window.lkProfileImage = (playerId, size) => {
  const name = window.LK_PROFILE_IMAGES.has(playerId) ? encodeURIComponent(playerId) : 'NoProfilePic';
  return size ? `img/portraits/${size}/${name}.webp` : `img/${name}.jpg`;
};

const portraitText = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

window.lkPortrait = (playerId, alt = '', { large = false, eager = false } = {}) => {
  const size = large ? 480 : 160;
  return `<img src="${window.lkProfileImage(playerId, size)}" alt="${portraitText(alt)}" width="${size}" height="${size}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
};

document.addEventListener('error', event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement)) return;
  const src = image.getAttribute('src');
  const optimized = /^img\/portraits\/(160|480)\/([\w-]+)\.webp$/.exec(src);
  if (!optimized && !image.dataset.portraitSize) return;
  if (optimized) {
    image.dataset.portraitSize = optimized[1];
    image.src = `img/${optimized[2]}.jpg`;
  } else if (src !== 'img/NoProfilePic.jpg') {
    image.src = `img/portraits/${image.dataset.portraitSize}/NoProfilePic.webp`;
  } else {
    const figure = image.parentElement;
    if (figure?.classList.contains('yearly-avatar')) figure.nextElementSibling?.classList.add('yearly-avatar-missing');
    (figure?.tagName === 'FIGURE' ? figure : image).remove();
  }
}, true);
