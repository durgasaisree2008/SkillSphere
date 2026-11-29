import { useEffect, useState } from 'react';
import { Upload, Search, Award, Download } from 'lucide-react';
import CertificateCard from '../components/CertificateCard.jsx';
import Modal, { ConfirmModal } from '../components/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import { saveFile, getFile, deleteFile } from '../utils/database.js';
import { uid, withActivity, formatBytes } from '../utils/helpers.js';

const TONES = ['lavender', 'peach', 'sage', 'blue', 'pink'];
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX = 5 * 1024 * 1024;
const today = () => new Date().toISOString().slice(0, 10);

export default function Certificates() {
  const { data, update } = useAuth();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [form, setForm] = useState({ title: '', issuer: '', issueDate: today(), skill: '' });
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null); // { cert, url }
  const [toDelete, setToDelete] = useState(null);

  // Revoke preview URL when it changes or the page closes.
  useEffect(() => () => preview && URL.revokeObjectURL(preview.url), [preview]);

  const openUpload = () => {
    setForm({ title: '', issuer: '', issueDate: today(), skill: '' });
    setFile(null);
    setError('');
    setUploadOpen(true);
  };

  const pickFile = (e) => {
    const f = e.target.files[0];
    setError('');
    if (!f) return setFile(null);
    const okType = ALLOWED.includes(f.type);
    if (!okType) { setFile(null); e.target.value = ''; return setError('Only PDF, JPG and PNG files are allowed.'); }
    if (f.size > MAX) { setFile(null); e.target.value = ''; return setError('File is too large. Maximum size is 5 MB.'); }
    setFile(f);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Certificate title is required.');
    if (!form.issuer.trim()) return setError('Issuing organization is required.');
    if (!form.issueDate) return setError('Issue date is required.');
    if (!file) return setError('Please choose a PDF, JPG or PNG file.');
    setSaving(true);
    try {
      const fileId = 'cert_' + uid();
      await saveFile(fileId, file);
      const cert = { id: uid(), fileId, title: form.title.trim(), issuer: form.issuer.trim(), issueDate: form.issueDate, skill: form.skill, fileName: file.name, fileType: file.type, fileSize: file.size };
      update((d) => withActivity({ ...d, certificates: [cert, ...d.certificates] }, 'Uploaded certificate: ' + cert.title));
      toast('Certificate uploaded');
      setUploadOpen(false);
    } catch {
      setError('Could not save the file in your browser storage. Try a smaller file or free up space.');
    }
    setSaving(false);
  };

  const view = async (cert) => {
    try {
      const blob = await getFile(cert.fileId);
      if (!blob) return toast('File not found in browser storage.', 'error');
      setPreview({ cert, url: URL.createObjectURL(blob) });
    } catch {
      toast('Could not open this file.', 'error');
    }
  };

  const confirmDelete = async () => {
    try { await deleteFile(toDelete.fileId); } catch { /* file may already be gone */ }
    update((d) => withActivity({ ...d, certificates: d.certificates.filter((c) => c.id !== toDelete.id) }, 'Deleted certificate: ' + toDelete.title));
    toast('Certificate deleted');
    setToDelete(null);
  };

  const q = query.trim().toLowerCase();
  const shown = data.certificates.filter((c) => !q || c.title.toLowerCase().includes(q) || c.issuer.toLowerCase().includes(q));

  return (
    <div className="page">
      <div className="toolbar">
        <div className="input-wrap search">
          <Search size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or issuer" aria-label="Search certificates" />
        </div>
        <button className="btn btn-primary" onClick={openUpload}><Upload size={17} /> Upload Certificate</button>
      </div>

      {shown.length === 0 ? (
        <div className="card empty">
          <Award size={44} aria-hidden="true" />
          <h3>{data.certificates.length === 0 ? 'No certificates yet' : 'No certificates match your search'}</h3>
          <p className="muted-card">{data.certificates.length === 0 ? 'Upload your first certificate (PDF, JPG or PNG) to keep all your achievements in one place.' : 'Try a different search term.'}</p>
          {data.certificates.length === 0 && <button className="btn btn-primary" onClick={openUpload}><Upload size={17} /> Upload Certificate</button>}
        </div>
      ) : (
        <div className="cards-grid">
          {shown.map((c, i) => <CertificateCard key={c.id} cert={c} tone={TONES[i % TONES.length]} onView={view} onDelete={setToDelete} />)}
        </div>
      )}

      <Modal open={uploadOpen} title="Upload certificate" onClose={() => setUploadOpen(false)}>
        <form onSubmit={save} noValidate>
          {error && <div className="alert error" role="alert">{error}</div>}
          <div className="field">
            <label htmlFor="c-title">Certificate title</label>
            <input id="c-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Java Programming Masterclass" autoFocus />
          </div>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="c-issuer">Issuing organization</label>
              <input id="c-issuer" value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} placeholder="e.g. Coursera" />
            </div>
            <div className="field">
              <label htmlFor="c-date">Issue date</label>
              <input id="c-date" type="date" max={today()} value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="c-skill">Related skill</label>
            <select id="c-skill" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })}>
              <option value="">None / general</option>
              {data.skills.map((s) => <option key={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="c-file">Certificate file (PDF, JPG or PNG, max 5 MB)</label>
            <input id="c-file" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={pickFile} />
            {file && <span className="meta small">Selected: {file.name} ({formatBytes(file.size)})</span>}
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setUploadOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save certificate'}</button>
          </div>
        </form>
      </Modal>

      <Modal open={!!preview} title={preview ? preview.cert.title : ''} onClose={() => setPreview(null)} wide>
        {preview && (
          <>
            <div className="preview-frame">
              {preview.cert.fileType.startsWith('image/') ? (
                <img src={preview.url} alt={'Certificate: ' + preview.cert.title} />
              ) : (
                <iframe src={preview.url} title={'Certificate: ' + preview.cert.title} />
              )}
            </div>
            <div className="form-actions">
              <a className="btn btn-ghost" href={preview.url} download={preview.cert.fileName}><Download size={16} /> Download</a>
              <button className="btn btn-primary" onClick={() => setPreview(null)}>Close</button>
            </div>
          </>
        )}
      </Modal>

      <ConfirmModal open={!!toDelete} title="Delete certificate?" message={toDelete ? 'Delete "' + toDelete.title + '" and its uploaded file? This cannot be undone.' : ''} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />
    </div>
  );
}
