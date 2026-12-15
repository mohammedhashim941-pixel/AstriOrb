import React, { useMemo, useState } from 'react';
import { X, Copy, Check, Download } from 'lucide-react';
import { CARD_QR_URL, CARD_URL, PERSON } from '../data/card';
import { brandedQrSvg, svgToPngDataUrl } from '../utils/brandedQr';
import { copyTextToClipboard, triggerHaptic } from '../utils/vcard';
import { track } from '../utils/analytics';
import { useDialog } from '../utils/useDialog';
import './QRCodeModal.css';

const QRCodeModal = ({ isOpen, onClose, onShowToast }) => {
  const [copied, setCopied] = useState(false);
  const dialogRef = useDialog(isOpen, onClose);
  const svg = useMemo(() => brandedQrSvg(CARD_QR_URL), []);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    triggerHaptic(15);
    const ok = await copyTextToClipboard(CARD_URL);
    if (ok) {
      setCopied(true);
      if (onShowToast) onShowToast('Card link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } else if (onShowToast) {
      onShowToast("Couldn't copy the link on this browser.", 'info');
    }
  };

  const handleDownload = async () => {
    triggerHaptic(15);
    track('qr_download');
    try {
      const link = document.createElement('a');
      link.href = await svgToPngDataUrl(svg, 1024);
      link.download = 'AstriOrb-Card-QR.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      if (onShowToast) onShowToast("Couldn't create the QR image.", 'info');
    }
  };

  return (
    <div className="pc-qr-overlay" onClick={onClose}>
      <div
        ref={dialogRef}
        className="pc-qr-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-dialog-title"
      >
        <button className="pc-qr-close-btn" onClick={onClose} type="button" aria-label="Close QR code">
          <X size={20} aria-hidden="true" />
        </button>

        <div className="pc-qr-header">
          <img src={PERSON.photo} alt="" className="pc-qr-portrait" width="384" height="384" />
          <span className="pc-qr-kicker">Scan to save my card</span>
          <h2 id="qr-dialog-title" className="pc-qr-title">{PERSON.fullName}</h2>
        </div>

        {/* Markup is built locally from our own URL, never from user input. */}
        <div
          className="pc-qr-code"
          role="img"
          aria-label="QR code linking to this business card"
          dangerouslySetInnerHTML={{ __html: svg }}
        />

        <p className="pc-qr-hint">Point a phone camera here, then tap Save Contact.</p>

        <div className="pc-qr-actions">
          <button className="pc-qr-action-btn" onClick={handleCopyLink} type="button">
            {copied ? <Check size={16} color="#34d399" aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
          <button className="pc-qr-action-btn" onClick={handleDownload} type="button">
            <Download size={16} aria-hidden="true" />
            <span>Download QR</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(QRCodeModal);
