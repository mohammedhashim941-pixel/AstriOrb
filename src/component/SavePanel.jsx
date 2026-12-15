import React, { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { CARD_QR_URL, CARD_URL } from '../data/card';
import { brandedQrSvg } from '../utils/brandedQr';
import { copyTextToClipboard } from '../utils/vcard';
import { track } from '../utils/analytics';
import './SavePanel.css';

const CARD_HOST = CARD_URL.replace(/^https?:\/\//, '');

/** Wide screens only: a QR code that hands this card to the visitor's phone. */
const SavePanel = ({ onShowToast }) => {
  const svg = useMemo(() => brandedQrSvg(CARD_QR_URL), []);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(CARD_URL);
    track('panel_copy_link');
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else if (onShowToast) {
      onShowToast("Couldn't copy the link on this browser.", 'info');
    }
  };

  return (
    <aside className="sp-panel" aria-labelledby="sp-title">
      <span className="sp-kicker">Save to your phone</span>
      <h2 id="sp-title" className="sp-title">Scan to keep my card.</h2>

      {/* Markup is built locally from our own URL, never from user input. */}
      <div
        className="sp-qr"
        role="img"
        aria-label="QR code that opens this card on your phone"
        dangerouslySetInnerHTML={{ __html: svg }}
      />

      <ol className="sp-steps">
        <li>
          <span>Point your phone&rsquo;s camera at the code.</span>
        </li>
        <li>
          <span>
            Tap <strong>Save Contact</strong> on the card that opens.
          </span>
        </li>
      </ol>

      <div className="sp-link">
        <span className="sp-link-text">{CARD_HOST}</span>
        <button type="button" className="sp-copy" onClick={handleCopy} aria-label="Copy card link">
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
    </aside>
  );
};

export default React.memo(SavePanel);
