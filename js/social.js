// One-click sharing, used by Cloud Island's share sheet and by every course's certificates.
//  - LinkedIn gives websites no way to fill in a post's text: its old “?shareActive=true&text=”
//    trick now opens an empty box for many people, and no share link can attach an image.
//    So “Share on LinkedIn” copies the post, then opens LinkedIn's official share box for the
//    post's link (share.php), which shows the certificate as a card. The learner pastes the post
//    (Ctrl+V) above the card and presses Post.
//    On a phone, it hands the image and the post to the phone's share menu instead: pick LinkedIn
//    and the image is attached, with the post above it.
//  - X's post box does take text with a link, which shows the same card.

export const linkedInShareURL = (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
export const xPostURL = (text) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;

const hashtags = (tags) => tags.map((t) => `#${t}`).join(' ');

// The ready-made LinkedIn post. url is the certificate's share link.
export const linkedInText = ({ title, about, url, tags }) => `🎓 I earned this certificate: “${title}”!

${about}

Try for yours 👇
${url}

${hashtags(tags)}`;

// The same for X, well under its 280 characters (X counts a link as 23). where: “in the …” / “on …”.
export const xText = ({ title, where, url, tags }) => `🎓 I earned the “${title}” certificate ${where}! Try for yours 👇
${url}

${hashtags(tags.slice(0, 2))}`;

// A phone or tablet: a touch screen and no mouse
export const onPhone = () => matchMedia('(hover: none) and (pointer: coarse)').matches;
export const canShareFile = (file) => !!(file && navigator.canShare?.({ files: [file] }));

export const copyText = (text) => (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => true, () => false);
// the post's link (its first URL), or this site's front page
const linkIn = (text) => (text.match(/https?:\/\/\S+/) || [location.origin + '/'])[0];

// Returns 'menu' when the phone's share menu opened (image attached), or 'linkedin' when
// LinkedIn's share box opened in a new tab (the post is on the clipboard).
export function shareOnLinkedIn({ text, file, title = '' }) {
  copyText(text);
  if (onPhone() && canShareFile(file)) {
    navigator.share({ files: [file], title, text }).catch(() => {});
    return 'menu';
  }
  window.open(linkedInShareURL(linkIn(text)), '_blank', 'noopener');
  return 'linkedin';
}

export function shareOnX(text) {
  window.open(xPostURL(text), '_blank', 'noopener');
}

// The phone's (or computer's) own share menu, for any app; resolves true once shared
export const shareMenu = ({ file, title = '', text }) => navigator.share({ files: [file], title, text }).then(() => true, () => false);

const PASTE = 'Ctrl+V (⌘V on a Mac)';

// What to tell the learner after “Share on LinkedIn”. linkCard: the post's link shows the image as
// its card; without one (a snapshot), the image is saved for the learner to add.
export const linkedInStatus = (how, linkCard = true) => (how === 'menu'
  ? '📤 Pick LinkedIn in the menu: the image is attached and your post is in the box. It’s copied too, so paste it if the box is empty.'
  : `✔ LinkedIn is opening. Your post is copied: click in LinkedIn’s box, press ${PASTE} to paste it, then Post. ${linkCard
    ? 'Your certificate shows as a card under the post.'
    : 'The image is in your downloads: add it with the photo button.'}`);
export const COPIED_STATUS = `📋 Post copied. Paste it into LinkedIn with ${PASTE}.`;
export const COPY_FAILED_STATUS = 'Could not copy. Select the post text above and copy it yourself.';
export const X_STATUS = '✔ X is opening with a short post and your certificate’s link, which shows the certificate as a card. Press Post.';

// The help line under the buttons
export const shareHelp = ({ phone, linkCard = true, x = true }) => [
  phone
    ? '“Share on LinkedIn” opens your phone’s share menu: pick LinkedIn and the image is attached, with this post above it.'
    : `“Share on LinkedIn” copies this post and opens LinkedIn’s share box${linkCard ? ', where your certificate shows as a card' : ''}. Paste the post there with ${PASTE} and press Post. (LinkedIn doesn’t let websites fill the post in for you${linkCard ? '' : '; the image is saved for you to add with the photo button'}.)`,
  x ? '“Post on X” posts a shorter version with the same link.' : '',
].join(' ').trim();
