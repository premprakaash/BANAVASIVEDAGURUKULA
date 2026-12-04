import { useEffect, useState } from 'react';
import { images, noticeContact } from '../data/site.js';
import { useLang } from '../i18n/LanguageContext.jsx';
import { PhoneIcon, WhatsAppIcon } from './Icons.jsx';

const KEY = 'notice-vedic-study-centre-seen';
const waLink = (text) => `https://wa.me/${noticeContact.whatsappNumber}?text=${encodeURIComponent(text)}`;

function NoticeActions({ n }) {
  return (
    <div className="notice__actions">
      <a className="btn btn--green" href={noticeContact.phoneHref}><PhoneIcon width="18" height="18" /> {n.call} {noticeContact.phone}</a>
      <a className="btn btn--outline-green" href={waLink(n.waMsg)} target="_blank" rel="noreferrer"><WhatsAppIcon width="18" height="18" /> {n.whatsapp}</a>
    </div>
  );
}

// Section on the Home page, so the notice stays available after the popup is closed.
export function NoticeSection() {
  const { t } = useLang();
  const n = t.notice;
  return (
    <section className="section notice" id="notice" aria-labelledby="notice-title">
      <div className="container">
        <p className="eyebrow">{n.eyebrow}</p>
        <h2 className="h2" id="notice-title">{n.title}</h2>
        <p className="body-lg notice__text">{n.text}</p>
        <a href={images.notice} target="_blank" rel="noreferrer" className="notice__image">
          <img src={images.notice} alt={n.imageAlt} width="1535" height="1024" loading="lazy" />
        </a>
        <p className="notice__fees">{n.fees}</p>
        <NoticeActions n={n} />
      </div>
    </section>
  );
}

// Popup shown once per browser session when the Home page opens.
export function NoticePopup() {
  const { t } = useLang();
  const n = t.notice;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* storage unavailable */ }
    if (seen) return undefined;
    const timer = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(timer);
  }, []);

  const close = () => {
    setOpen(false);
    try { sessionStorage.setItem(KEY, '1'); } catch { /* storage unavailable */ }
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;
  return (
    <div className="notice-modal" role="dialog" aria-modal="true" aria-label={n.title} onClick={close}>
      <div className="notice-modal__box" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="notice-modal__close" onClick={close} aria-label={n.close}>×</button>
        <img src={images.notice} alt={n.imageAlt} width="1535" height="1024" />
        <div className="notice-modal__body">
          <p className="notice__fees">{n.fees}</p>
          <NoticeActions n={n} />
        </div>
      </div>
    </div>
  );
}
