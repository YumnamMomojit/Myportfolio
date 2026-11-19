// The share sheet for certificates and progress snapshots: a preview of the image, plus
// “Share on LinkedIn” (see social.js), “Post on X”, the share menu, download and copy.
import { esc } from './utils.js';
import { downloadBlob } from './cert-image.js';
import { shareOnLinkedIn, shareOnX, shareMenu, canShareFile, onPhone, linkedInStatus, X_STATUS, shareHelp, copyText, COPIED_STATUS, COPY_FAILED_STATUS } from './social.js';

let current = null; // { blob, url, file, filename, title, text, xText, downloaded, onAction, linkCard }

// linkCard: the post text holds a share link whose preview card already shows the image,
// so “Share on LinkedIn” doesn't need the image attached by hand.
// xText: a short post for X (no X button without one).
export async function openShareSheet({ UI, kicker, title, color, canvas, filename, alt, text, xText = '', intro = '', extra = '', note = '', onAction = null, linkCard = false }) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (current) URL.revokeObjectURL(current.url);
  const file = new File([blob], filename, { type: 'image/png' });
  current = { blob, url: URL.createObjectURL(blob), file, filename, title, text, xText, downloaded: false, onAction, linkCard };
  const canNative = canShareFile(file);
  const canCopy = typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
  UI.showRawPanel({
    kicker, title, color,
    html: `${intro}
      <figure class="share-preview"><img src="${current.url}" alt="${esc(alt || title)}" /></figure>
      <div class="share-actions">
        <button class="btn primary li-post" data-share="linkedin"><b class="li-mark">in</b> Share on LinkedIn</button>
        ${xText ? '<button class="btn x-post" data-share="x"><b class="x-mark">𝕏</b> Post on X</button>' : ''}
        ${canNative ? '<button class="btn" data-share="native">📤 Share…</button>' : ''}
        <button class="btn" data-share="download">⬇ Download image</button>
        <button class="btn" data-share="copytext">📋 Copy post</button>
        ${canCopy ? '<button class="btn" data-share="copy">🖼 Copy image</button>' : ''}
        ${extra}
      </div>
      <p class="share-status" id="share-status" role="status" aria-live="polite"></p>
      <label class="share-text"><span>Your post (edit it as you like)</span><textarea id="share-text" rows="8" spellcheck="true">${esc(text)}</textarea></label>
      <p class="muted">${shareHelp({ phone: canNative && onPhone(), linkCard, x: !!xText })} ${note}</p>`,
  });
}

function status(msg) {
  const el = document.getElementById('share-status');
  if (el) el.textContent = msg;
}
function download() {
  downloadBlob(current.blob, current.filename);
  current.downloaded = true;
}

// Called from the page's click handler; returns true when it handled the click
export function handleShareClick(target) {
  const b = target.closest('[data-share]');
  if (!b || !current) return false;
  const kind = b.dataset.share;
  const text = document.getElementById('share-text')?.value || current.text;
  if (kind === 'download') {
    download();
    status('⬇ Saved to your downloads.');
  } else if (kind === 'copy') {
    navigator.clipboard.write([new ClipboardItem({ 'image/png': current.blob })]).then(
      () => status('📋 Image copied. Paste it into a LinkedIn post with Ctrl+V.'),
      () => status('This browser would not copy the image. Use “Download image” instead.')
    );
  } else if (kind === 'linkedin') {
    const how = shareOnLinkedIn({ text, file: current.file, title: current.title });
    if (how === 'linkedin' && !current.linkCard && !current.downloaded) download();
    status(linkedInStatus(how, current.linkCard));
  } else if (kind === 'x') {
    shareOnX(current.xText);
    status(X_STATUS);
  } else if (kind === 'native') {
    shareMenu({ file: current.file, title: current.title, text });
  } else if (kind === 'copytext') {
    copyText(text).then((ok) => status(ok ? COPIED_STATUS : COPY_FAILED_STATUS));
  } else if (kind === 'link') {
    navigator.clipboard?.writeText(b.dataset.link).then(
      () => status('🔗 Link copied.'),
      () => status(b.dataset.link)
    );
  } else return false;
  current.onAction?.(kind);
  return true;
}
