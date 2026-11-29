import { useEffect, useState } from 'react';
import { FileText, Eye, Trash2, Building2, CalendarDays } from 'lucide-react';
import { getFile } from '../utils/database.js';
import { fmtDate, formatBytes } from '../utils/helpers.js';

export default function CertificateCard({ cert, onView, onDelete, tone }) {
  const [thumb, setThumb] = useState(null);
  const isImage = cert.fileType.startsWith('image/');

  useEffect(() => {
    if (!isImage) return;
    let url;
    let cancelled = false;
    getFile(cert.fileId)
      .then((blob) => {
        if (blob && !cancelled) {
          url = URL.createObjectURL(blob);
          setThumb(url);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [cert.fileId, isImage]);

  return (
    <article className={'card cert-card tone-' + tone}>
      <div className="cert-preview">
        {thumb ? <img src={thumb} alt={'Preview of ' + cert.title} /> : <FileText size={42} aria-hidden="true" />}
        <span className="badge file-badge">{isImage ? 'IMAGE' : 'PDF'}</span>
      </div>
      <h3>{cert.title}</h3>
      <p className="meta"><Building2 size={14} /> {cert.issuer}</p>
      <p className="meta"><CalendarDays size={14} /> {fmtDate(cert.issueDate)}</p>
      {cert.skill && <span className="chip">{cert.skill}</span>}
      <p className="meta small">{cert.fileName} ({formatBytes(cert.fileSize)})</p>
      <div className="card-actions">
        <button className="btn btn-small btn-primary" onClick={() => onView(cert)}>
          <Eye size={15} /> Preview
        </button>
        <button className="btn btn-small btn-ghost danger-text" onClick={() => onDelete(cert)}>
          <Trash2 size={15} /> Delete
        </button>
      </div>
    </article>
  );
}
