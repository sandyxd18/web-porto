import React, { useState, useEffect } from 'react';
import {
  Edit, Plus, Trash2, X, LogOut, LayoutDashboard, Shield, ArrowUpRight,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* Static design data                                                  */
/* ------------------------------------------------------------------ */

// Hero pixel panel: [col, row, width, height, color, label?, labelColor?] on a 10 x 10 grid
const HERO_BLOCKS = [
  [5, 1, 3, 3, '#F5F5F5', 'core', '#0A0A0A'],
  [8, 4, 1, 1, '#8A8A8A'],
  [3, 3, 1, 2, '#3A3A3A'],
  [4, 5, 2, 2, '#3B82F6', 'vlan', '#F5F5F5'],
  [1, 2, 1, 1, '#5A5A5A'],
  [2, 7, 1, 1, '#3A3A3A'],
  [7, 6, 1, 1, '#5A5A5A'],
  [7, 8, 2, 2, '#8A8A8A', 'edge', '#0A0A0A'],
  [6, 4, 1, 1, '#3A3A3A'],
  [0, 9, 1, 1, '#262626'],
  [9, 0, 1, 1, '#262626'],
  [5, 9, 1, 1, '#3A3A3A'],
];

// Footer pixel strip, 30 columns x 2 rows
const STRIP_ROWS = [
  '18512.821.w1.111.1.32.11318.w1',
  '3123..b2..131..53.w2151.......',
];
const STRIP_COLORS = {
  '1': '#141414', '2': '#262626', '3': '#3A3A3A', '5': '#5A5A5A',
  '8': '#8A8A8A', w: '#F5F5F5', b: '#3B82F6',
};

// Service icons: 2 x 2 pixel marks, cycled per card
const SERVICE_ICONS = [
  [[0, 0, 1, '#F5F5F5'], [1, 1, 1, '#8A8A8A']],
  [[1, 0, 1, '#8A8A8A'], [0, 1, 1, '#F5F5F5']],
  [[0, 0, 2, '#F5F5F5'], [1, 1, 1, '#8A8A8A']],
];

const METRICS = [
  { label: 'Experience', value: '2+ yrs' },
  { label: 'Focus', value: 'Network & Infra' },
  { label: 'Stack', value: 'MikroTik / Cisco' },
  { label: 'Based in', value: 'Bogor, ID' },
];

const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://admin.localhost:8080';

const NAV = [
  { href: '#services', label: 'Services' },
  { href: '#portfolios', label: 'Projects' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
];

const pad2 = (n) => String(n).padStart(2, '0');

const socialHandle = (link) => {
  try {
    const path = new URL(link.url).pathname.replace(/\/+$/, '');
    const last = path.split('/').filter(Boolean).pop() || '';
    if (!last) return new URL(link.url).hostname;
    return link.name?.toLowerCase() === 'instagram' ? `@${last}` : last;
  } catch {
    return link.url;
  }
};

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function LogoS({ className = '' }) {
  return (
    <svg viewBox="0 0 32 40" className={className} aria-hidden="true">
      <path d="M0 0H32V8H8V16H32V40H0V32H24V24H0Z" fill="currentColor" />
    </svg>
  );
}

function EditButton({ onClick, label, icon = 'edit', className = '' }) {
  const Icon = icon === 'plus' ? Plus : Edit;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[11px] border border-accent/50 text-accent-soft bg-bg hover:bg-accent/10 transition ${className}`}
    >
      <Icon className="w-3 h-3" />
      {label && <span>{label}</span>}
    </button>
  );
}

function SectionHeader({ index, eyebrow, title, description, action }) {
  return (
    <div className="grid lg:grid-cols-3 border-b border-line">
      <div className="lg:col-span-2 flex">
        <div className="w-[72px] sm:w-[120px] shrink-0 border-r border-line px-5 sm:px-8 py-10 sm:py-11">
          <span className="text-sm text-accent-soft">[{pad2(index)}]</span>
        </div>
        <div className="flex-1 min-w-0 px-6 sm:px-10 py-10 space-y-2.5">
          <p className="text-xs tracking-[0.1em] uppercase text-dim">{eyebrow}</p>
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink">{title}</h2>
            {action}
          </div>
        </div>
      </div>
      {description && (
        <div className="border-t lg:border-t-0 lg:border-l border-line px-6 sm:px-10 py-8 lg:py-10 flex items-end">
          <p className="text-sm leading-relaxed text-muted max-w-[400px]">{description}</p>
        </div>
      )}
    </div>
  );
}

function ColumnLabel({ name, meta, action }) {
  return (
    <div className="flex items-center justify-between gap-3 bg-panel border-b border-line px-6 sm:px-8 py-3.5 text-xs">
      <span className="text-ink">{name}</span>
      <span className="flex items-center gap-3 text-faint">
        {meta}
        {action}
      </span>
    </div>
  );
}

function PixelPanel() {
  return (
    <div className="pixel-grid relative w-full aspect-square overflow-hidden" aria-hidden="true">
      <span className="absolute left-4 top-4 text-[11px] text-faint">~/rack-01</span>
      {HERO_BLOCKS.map(([c, r, w, h, color, label, labelColor], i) => (
        <div
          key={i}
          className="absolute"
          style={{
            left: `calc(${c * 10}% + 1px)`,
            top: `calc(${r * 10}% + 1px)`,
            width: `calc(${w * 10}% - 1px)`,
            height: `calc(${h * 10}% - 1px)`,
            background: color,
          }}
        >
          {label && (
            <span
              className="absolute left-3 bottom-2.5 text-[11px] font-medium"
              style={{ color: labelColor }}
            >
              {label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

function PixelStrip() {
  return (
    <div className="grid" style={{ gridTemplateColumns: 'repeat(30, minmax(0, 1fr))' }} aria-hidden="true">
      {STRIP_ROWS.flatMap((row, r) =>
        row.split('').map((ch, c) => (
          <div
            key={`${r}-${c}`}
            className="aspect-square"
            style={{ background: STRIP_COLORS[ch] || 'transparent' }}
          />
        )),
      )}
    </div>
  );
}

function ServiceIcon({ variant }) {
  const cells = SERVICE_ICONS[variant % SERVICE_ICONS.length];
  return (
    <div className="relative w-12 h-12 bg-raised" aria-hidden="true">
      {cells.map(([x, y, w, color], i) => (
        <span
          key={i}
          className="absolute"
          style={{ left: x * 24, top: y * 24, width: w * 24, height: 24, background: color }}
        />
      ))}
    </div>
  );
}

function ProjectCover({ project, index }) {
  if (project.image) {
    return (
      <div className="relative aspect-[12/7] overflow-hidden border-b border-line bg-raised">
        <img
          src={project.image}
          alt={project.title}
          loading="lazy"
          className="w-full h-full object-cover grayscale contrast-110 opacity-80 transition duration-300 group-hover:grayscale-0 group-hover:opacity-100"
        />
        <span className="absolute left-0 top-0 bg-bg/90 border-r border-b border-line px-3 py-1.5 text-[11px] text-muted">
          P-{pad2(index + 1)}
        </span>
      </div>
    );
  }
  return (
    <div className="relative aspect-[12/7] overflow-hidden border-b border-line bg-gradient-to-br from-[#101010] to-[#1C1C1C]">
      <span className="absolute right-[20%] top-[36%] w-[20%] aspect-square bg-ink" />
      <span className="absolute right-[40%] top-[70%] w-[10%] aspect-square bg-line-strong" />
      <span className="absolute right-[10%] top-[70%] w-[10%] aspect-square bg-accent" />
      <span className="absolute left-0 top-0 bg-bg/90 border-r border-b border-line px-3 py-1.5 text-[11px] text-muted">
        P-{pad2(index + 1)}
      </span>
    </div>
  );
}

// Empty cells that complete the last row of a 3-column hairline grid
// (gap-px on a bg-line parent), so the lines stay continuous. Desktop only:
// on mobile the grid is a single column.
function RowFillers({ count = 0, columns = 3 }) {
  const missing = (columns - (count % columns)) % columns;
  return Array.from({ length: missing }, (_, i) => (
    <div key={`filler-${i}`} className="hidden md:block bg-bg" aria-hidden="true" />
  ));
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [auth, setAuth] = useState({ authenticated: false, username: null });
  const [editMode, setEditMode] = useState(true);

  // Edit modal state
  const [activeModal, setActiveModal] = useState(null);
  const [formState, setFormState] = useState({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Name of the file uploaded in the open form, per field, until it is saved
  const [uploadedNames, setUploadedNames] = useState({});

  useEffect(() => {
    fetchContent();
    checkAuth();
  }, []);

  const fetchContent = async () => {
    try {
      const res = await fetch('/api/v1/public/content');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error('Failed to fetch content:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkAuth = async () => {
    try {
      const res = await fetch('/api/v1/auth/me', { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setAuth(json);
      }
    } catch (err) {
      console.error('Auth check error:', err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' });
    setAuth({ authenticated: false, username: null });
  };

  const openEditModal = (type, item = {}) => {
    setActiveModal(type);
    setFormState({ ...item });
    setUploadedNames({});
  };

  const closeModal = () => {
    setActiveModal(null);
    setFormState({});
    setUploadedNames({});
  };

  const handleFileUpload = async (e, fieldName, { pdfOnly = false } = {}) => {
    const input = e.target;
    const file = input.files[0];
    if (!file) return;
    if (pdfOnly && !(file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      alert('Please choose a PDF file.');
      input.value = '';
      return;
    }
    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/v1/admin/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        setFormState((prev) => ({ ...prev, [fieldName]: json.url }));
        setUploadedNames((prev) => ({ ...prev, [fieldName]: file.name }));
      } else {
        const reason =
          res.status === 401 ? 'your session has expired, log in again'
          : res.status === 413 ? 'the file is larger than 20 MB'
          : `server answered ${res.status}`;
        alert(`Upload failed: ${reason}.`);
        input.value = '';
      }
    } catch (err) {
      alert('Upload failed: ' + err.message);
      input.value = '';
    } finally {
      setUploading(false);
    }
  };

  const saveContent = async (endpoint, method = 'PUT') => {
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/${endpoint}`, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
        credentials: 'include',
      });
      if (res.ok) {
        await fetchContent();
        closeModal();
      } else {
        const err = await res.json().catch(() => ({}));
        const detail = Array.isArray(err.detail)
          ? err.detail.map((d) => `${(d.loc || []).slice(1).join('.') || 'field'}: ${d.msg}`).join('\n')
          : err.detail;
        alert(`Save failed: ${detail || res.statusText || 'Error'}`);
      }
    } catch (err) {
      alert(`Error saving: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const deleteContent = async (endpoint) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/v1/admin/${endpoint}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        await fetchContent();
        closeModal();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  // Admin routes per modal type (education is singular on the backend)
  const ENDPOINTS = { service: 'services', portfolio: 'portfolios', education: 'education', skill: 'skills' };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center text-muted font-mono text-xs">
        <div className="flex items-center gap-3 border border-line bg-panel px-4 py-2.5">
          <LogoS className="w-3 h-[15px] text-ink" />
          <span>loading</span>
          <span className="w-2 h-4 bg-ink cursor-blink" />
        </div>
      </div>
    );
  }

  const { settings, headings, services, portfolios, education, skills, contact_info, social_links } = data || {};
  const getHeading = (name) => headings?.find((h) => h.name === name) || {};
  const canEdit = auth.authenticated && editMode;

  const emailInfo = contact_info?.find((c) => /mail/i.test(c.label) || /@/.test(c.value));
  const mailto = emailInfo ? `mailto:${emailInfo.value}` : '#contact';
  const promptUser = (settings?.hero_name || 'sandy').toLowerCase().split(' ')[0];
  const promptHost = (settings?.brand_name || 'sxd').toLowerCase();

  // Fill the last row of the skill grid so the 1px grid lines stay closed
  const skillCount = skills?.length || 0;
  const skillFillers = {
    sm: (3 - (skillCount % 3)) % 3,
    lg: (5 - (skillCount % 5)) % 5,
    base: skillCount % 2,
  };
  const maxFillers = Math.max(skillFillers.sm, skillFillers.lg, skillFillers.base);

  const inputClass = 'w-full px-3 py-2 bg-bg border border-line text-ink focus:border-accent focus:outline-none';

  return (
    <div className="min-h-screen bg-bg text-ink font-mono">
      {/* Admin control bar */}
      {auth.authenticated && (
        <div className="sticky top-0 z-40 bg-panel border-b border-line px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border border-line text-muted">
              <Shield className="w-3 h-3" /> admin: <span className="text-ink">{auth.username}</span>
            </span>
            <button
              type="button"
              onClick={() => setEditMode(!editMode)}
              className={`px-2.5 py-1 border transition ${
                editMode ? 'bg-accent border-accent text-ink' : 'border-line text-muted hover:text-ink'
              }`}
            >
              edit mode: {editMode ? 'on' : 'off'}
            </button>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={ADMIN_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-muted hover:text-ink transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> dashboard
            </a>
            <button type="button" onClick={handleLogout} className="flex items-center gap-1.5 text-danger hover:opacity-80 transition">
              <LogOut className="w-3.5 h-3.5" /> logout
            </button>
          </div>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto min-[1441px]:border-x min-[1441px]:border-line">
        {/* Navbar */}
        <header className="flex h-16 items-stretch border-b border-line">
          <a href="#" className="flex items-stretch shrink-0 md:border-r border-line" aria-label="Home">
            <span className="flex w-16 items-center justify-center border-r border-line">
              <LogoS className="w-8 h-10 text-ink" />
            </span>
            <span className="flex items-center gap-3.5 pl-4 pr-7">
              <span className="text-[15px] font-bold">{settings?.brand_name || 'SXD'}</span>
              <span className="hidden sm:inline text-[13px] text-muted">// IT_OPS</span>
            </span>
          </a>

          <nav className="hidden md:flex flex-1 items-center gap-9 px-8 text-[13px] text-muted">
            {NAV.map((item, i) => (
              <a key={item.href} href={item.href} className="hover:text-ink transition-colors">
                [{i + 1}] {item.label}
              </a>
            ))}
          </nav>
          <div className="flex-1 md:hidden" />

          <div className="flex items-center gap-4 md:border-l border-line px-4 sm:px-7">
            <span className="hidden lg:flex items-center gap-2 text-xs text-muted">
              <span className="w-2 h-2 bg-accent" /> open to work
            </span>
            {canEdit && (
              <EditButton onClick={() => openEditModal('settings', settings)} label="resume" />
            )}
            {settings?.resume_file && (
              <a
                href={settings.resume_file}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-ink text-bg px-4 py-2 text-[13px] font-medium hover:bg-white transition"
              >
                Resume.pdf <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </header>

        {/* Hero */}
        <section className="grid lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_560px] border-b border-line">
          <div className="flex flex-col justify-center gap-7 px-6 sm:px-10 xl:px-16 py-14 lg:py-12">
            {canEdit && (
              <div>
                <EditButton onClick={() => openEditModal('settings', settings)} label="edit hero & settings" />
              </div>
            )}
            <p className="flex flex-wrap items-center gap-2.5 text-[15px]">
              <span className="text-muted">{promptUser}@{promptHost}:~$</span>
              <span className="text-ink">whoami --verbose</span>
              <span className="w-[9px] h-[18px] bg-ink cursor-blink" aria-hidden="true" />
            </p>
            <h1 className="text-[40px] sm:text-6xl xl:text-[68px] font-bold leading-[1.08] tracking-[-0.03em]">
              <span className="block text-ink">{settings?.hero_name}</span>
              <span className="block text-muted">{settings?.hero_name_highlight}</span>
            </h1>
            <p className="max-w-[560px] text-[15px] leading-[1.65] text-muted">{settings?.hero_intro}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#contact" className="inline-flex items-center gap-2 bg-ink text-bg px-[22px] py-[13px] text-sm font-medium hover:bg-white transition">
                Hire me <span aria-hidden="true">→</span>
              </a>
              <a href="#portfolios" className="inline-flex items-center border border-line-strong px-[22px] py-[13px] text-sm font-medium text-ink hover:border-muted transition">
                View projects
              </a>
            </div>
          </div>
          <div className="hidden lg:block border-l border-line">
            <PixelPanel />
          </div>
        </section>

        {/* Metrics strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border-b border-line">
          {METRICS.map((m, i) => (
            <div
              key={m.label}
              className={[
                'px-6 sm:px-8 py-7 space-y-2 border-line',
                i % 2 === 0 ? 'border-r' : '',
                i === 1 ? 'lg:border-r' : '',
                i < 2 ? 'border-b lg:border-b-0' : '',
              ].join(' ')}
            >
              <p className="text-[11px] tracking-[0.08em] uppercase text-dim">{m.label}</p>
              <p className="text-lg sm:text-2xl font-bold text-ink">{m.value}</p>
            </div>
          ))}
        </section>

        {/* Services */}
        <section id="services" className="border-b border-line scroll-mt-12">
          <SectionHeader
            index={1}
            eyebrow={getHeading('services')?.pre_title || 'Services'}
            title={getHeading('services')?.title || 'Specialized in'}
            description={getHeading('services')?.description || 'The areas I work in day to day, from the rack to the hypervisor.'}
            action={canEdit && (
              <EditButton
                icon="plus"
                label="add service"
                onClick={() => openEditModal('create-service', { order: (services?.length || 0) + 1 })}
              />
            )}
          />
          <div className="grid md:grid-cols-3 gap-px bg-line">
            {services?.map((serv, i) => (
              <article key={serv.id} className="flex flex-col gap-[18px] bg-bg px-6 sm:px-10 pt-10 pb-12">
                <div className="flex items-start justify-between pb-6">
                  <ServiceIcon variant={i} />
                  <div className="flex items-center gap-3">
                    {canEdit && <EditButton onClick={() => openEditModal('edit-service', serv)} />}
                    <span className="text-xs text-faint">S-{pad2(i + 1)}</span>
                  </div>
                </div>
                <h3 className="text-[22px] font-bold text-ink">{serv.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{serv.description}</p>
              </article>
            ))}
            <RowFillers count={services?.length} />
          </div>
        </section>

        {/* Projects */}
        <section id="portfolios" className="border-b border-line scroll-mt-12">
          <SectionHeader
            index={2}
            eyebrow={getHeading('portfolios')?.pre_title || 'My projects'}
            title={getHeading('portfolios')?.title || 'Featured work'}
            description={getHeading('portfolios')?.description || 'Recent jobs on production networks, virtualization clusters and server fleets.'}
            action={canEdit && (
              <EditButton
                icon="plus"
                label="add project"
                onClick={() => openEditModal('create-portfolio', { order: (portfolios?.length || 0) + 1 })}
              />
            )}
          />
          <div className="grid md:grid-cols-3 gap-px bg-line">
            {portfolios?.map((p, i) => (
              <article key={p.id} className="group relative flex flex-col bg-bg">
                {canEdit && (
                  <EditButton
                    onClick={() => openEditModal('edit-portfolio', p)}
                    className="absolute right-3 top-3 z-10"
                  />
                )}
                <ProjectCover project={p} index={i} />
                <div className="flex flex-col gap-3.5 px-6 sm:px-8 pt-7 pb-9">
                  {p.tags && (
                    <p className="text-xs text-soft">
                      {p.tags.split(',').map((t) => t.trim()).filter(Boolean).join(' · ')}
                    </p>
                  )}
                  <h3 className="text-[19px] font-bold text-ink">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-muted">{p.description}</p>
                </div>
              </article>
            ))}
            <RowFillers count={portfolios?.length} />
          </div>
        </section>

        {/* Skills & education */}
        <section id="skills" className="border-b border-line scroll-mt-12">
          <SectionHeader
            index={3}
            eyebrow={getHeading('skills')?.pre_title || 'Learning path'}
            title={getHeading('skills')?.title || 'Skills & education'}
            description={getHeading('skills')?.description}
          />
          <div className="grid lg:grid-cols-3">
            {/* Education */}
            <div className="border-b lg:border-b-0 lg:border-r border-line">
              <ColumnLabel
                name="education.log"
                meta={`${education?.length || 0} entries`}
                action={canEdit && (
                  <EditButton icon="plus" onClick={() => openEditModal('create-education', { order: (education?.length || 0) + 1 })} />
                )}
              />
              <div className="divide-y divide-line">
                {education?.map((ed) => {
                  const current = /present|now|sekarang/i.test(ed.years || '');
                  return (
                    <div key={ed.id} className="flex flex-col gap-2.5 px-6 sm:px-8 pt-8 pb-9">
                      <div className="flex items-center justify-between gap-3 pb-1.5">
                        <span className={`text-xs ${current ? 'text-accent-soft' : 'text-muted'}`}>{ed.years}</span>
                        <span className="flex items-center gap-2">
                          {canEdit && <EditButton onClick={() => openEditModal('edit-education', ed)} />}
                          <span className={`border border-line-strong px-2 py-0.5 text-[11px] ${current ? 'text-accent-soft' : 'text-muted'}`}>
                            {current ? 'in progress' : 'completed'}
                          </span>
                        </span>
                      </div>
                      <h3 className="text-[19px] font-bold text-ink">{ed.title}</h3>
                      <p className="text-sm leading-relaxed text-muted">{ed.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Skills */}
            <div className="lg:col-span-2 flex flex-col">
              <ColumnLabel
                name="system.competencies"
                meta={`${skillCount} modules`}
                action={canEdit && (
                  <EditButton icon="plus" onClick={() => openEditModal('create-skill', { column: 1, order: skillCount + 1 })} />
                )}
              />
              <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 auto-rows-fr gap-px bg-line">
                {skills?.map((sk, i) => (
                  <div key={sk.id} className="flex min-h-[132px] flex-col justify-between bg-bg p-[22px]">
                    <div className="flex items-center justify-between">
                      <span className="w-3 h-3 bg-faint" />
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() => openEditModal('edit-skill', sk)}
                          className="text-faint hover:text-accent-soft"
                          aria-label={`Edit ${sk.name}`}
                        >
                          <Edit className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[11px] text-faint">{pad2(i + 1)}</span>
                      )}
                    </div>
                    <span className="text-[15px] font-medium text-ink">{sk.name}</span>
                  </div>
                ))}
                {Array.from({ length: maxFillers }).map((_, i) => (
                  <div
                    key={`filler-${i}`}
                    aria-hidden="true"
                    className={`bg-bg ${i < skillFillers.base ? '' : 'hidden'} ${
                      i < skillFillers.sm ? 'sm:block' : 'sm:hidden'
                    } ${i < skillFillers.lg ? 'lg:block' : 'lg:hidden'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="border-b border-line scroll-mt-12">
          <SectionHeader
            index={4}
            eyebrow="Contact"
            title="Let's work together"
            description="Open for internships, freelance network jobs and infra projects. Replies within a day."
          />
          <div className="grid lg:grid-cols-3">
            <div className="border-b lg:border-b-0 lg:border-r border-line">
              <ColumnLabel name="reach_me.txt" meta={`${contact_info?.length || 0} channels`} />
              <div className="divide-y divide-line">
                {contact_info?.map((ci) => (
                  <div key={ci.id} className="flex flex-col gap-2 px-6 sm:px-8 py-6">
                    <span className="text-[11px] tracking-[0.08em] uppercase text-dim">{ci.label}</span>
                    {/@/.test(ci.value) ? (
                      <a href={`mailto:${ci.value}`} className="text-[15px] text-ink hover:text-accent-soft break-all">{ci.value}</a>
                    ) : /^\+?[\d\s-]{8,}$/.test(ci.value) ? (
                      <a href={`tel:${ci.value.replace(/[\s-]/g, '')}`} className="text-[15px] text-ink hover:text-accent-soft">{ci.value}</a>
                    ) : (
                      <span className="text-[15px] text-ink">{ci.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="border-b lg:border-b-0 lg:border-r border-line">
              <ColumnLabel name="socials.txt" meta="elsewhere" />
              <div className="divide-y divide-line">
                {social_links?.map((sl) => (
                  <a
                    key={sl.id}
                    href={sl.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-4 px-6 sm:px-8 py-6 hover:bg-panel transition"
                  >
                    <span className="w-2.5 h-2.5 bg-faint group-hover:bg-accent transition" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[15px] font-medium text-ink">{sl.name}</span>
                      <span className="block truncate text-xs text-muted mt-1.5">{socialHandle(sl)}</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-ink transition" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-10 bg-ink text-bg px-6 sm:px-9 py-10">
              <div className="space-y-3.5">
                <p className="text-[13px] text-dim">$ ./hire --now</p>
                <p className="text-3xl font-bold leading-[1.18] tracking-[-0.02em]">Got a network that needs fixing?</p>
              </div>
              <a href={mailto} className="self-start inline-flex items-center gap-2.5 bg-bg text-ink px-[22px] py-[13px] text-sm font-medium hover:bg-[#1a1a1a] transition">
                Send an email <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer>
          <PixelStrip />
          <div className="flex items-start justify-between gap-6 border-t border-line px-6 sm:px-8 py-[22px] text-xs">
            <p className="min-w-0 text-muted">
              {settings?.footer_copyright?.replaceAll('{year}', new Date().getFullYear())}{' '}
              {settings?.footer_credit_name && (settings?.footer_credit_url ? (
                <a href={settings.footer_credit_url} target="_blank" rel="noreferrer" className="text-ink hover:underline">
                  {settings.footer_credit_name}
                </a>
              ) : (
                <span className="text-ink">{settings.footer_credit_name}</span>
              ))}
            </p>
            <a href="#" className="shrink-0 whitespace-nowrap text-ink hover:text-accent-soft">↑ back to top</a>
          </div>
        </footer>
      </div>

      {/* Slide-over editor */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex justify-end" onClick={closeModal}>
          <div
            className="w-full max-w-md bg-panel border-l border-line p-6 overflow-y-auto h-full flex flex-col justify-between text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex justify-between items-center pb-3 mb-4 border-b border-line">
                <h3 className="text-sm font-bold text-ink">edit: {activeModal.replace('-', ' ')}</h3>
                <button type="button" onClick={closeModal} className="text-muted hover:text-ink" aria-label="Close">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                {activeModal === 'settings' && (
                  <>
                    <div>
                      <label className="block text-muted mb-1">Brand Name</label>
                      <input type="text" value={formState.brand_name || ''} onChange={(e) => setFormState({ ...formState, brand_name: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Pre-title</label>
                      <input type="text" value={formState.pre_title || ''} onChange={(e) => setFormState({ ...formState, pre_title: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Hero Name</label>
                      <input type="text" value={formState.hero_name || ''} onChange={(e) => setFormState({ ...formState, hero_name: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Hero Highlight Name</label>
                      <input type="text" value={formState.hero_name_highlight || ''} onChange={(e) => setFormState({ ...formState, hero_name_highlight: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Hero Intro Text</label>
                      <textarea rows="3" value={formState.hero_intro || ''} onChange={(e) => setFormState({ ...formState, hero_intro: e.target.value })} className={inputClass} />
                    </div>
                    <div className="border border-line p-3 space-y-2">
                      <label className="block text-muted">Resume (PDF)</label>
                      <p className="text-soft break-all">
                        {uploadedNames.resume_file ? (
                          <>New file: <span className="text-ink">{uploadedNames.resume_file}</span></>
                        ) : formState.resume_file ? (
                          <>
                            Current:{' '}
                            <a href={formState.resume_file} target="_blank" rel="noreferrer" className="text-ink underline">
                              {formState.resume_file.split('/').pop()}
                            </a>
                          </>
                        ) : (
                          'No resume uploaded yet.'
                        )}
                      </p>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(e) => handleFileUpload(e, 'resume_file', { pdfOnly: true })}
                        className="w-full text-xs text-muted"
                      />
                      {uploadedNames.resume_file && (
                        <p className="text-accent-soft">Uploaded. Click Save to replace the resume on the site.</p>
                      )}
                    </div>
                  </>
                )}

                {(activeModal === 'create-service' || activeModal === 'edit-service') && (
                  <>
                    <div>
                      <label className="block text-muted mb-1">Title</label>
                      <input type="text" value={formState.title || ''} onChange={(e) => setFormState({ ...formState, title: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Description</label>
                      <textarea rows="3" value={formState.description || ''} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className={inputClass} />
                    </div>
                  </>
                )}

                {(activeModal === 'create-portfolio' || activeModal === 'edit-portfolio') && (
                  <>
                    <div>
                      <label className="block text-muted mb-1">Title</label>
                      <input type="text" value={formState.title || ''} onChange={(e) => setFormState({ ...formState, title: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Tags (comma separated)</label>
                      <input type="text" value={formState.tags || ''} onChange={(e) => setFormState({ ...formState, tags: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Description</label>
                      <textarea rows="3" value={formState.description || ''} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Upload Image</label>
                      <input type="file" onChange={(e) => handleFileUpload(e, 'image')} className="w-full text-xs text-muted" />
                    </div>
                  </>
                )}

                {(activeModal === 'create-education' || activeModal === 'edit-education') && (
                  <>
                    <div>
                      <label className="block text-muted mb-1">School / Institution</label>
                      <input type="text" value={formState.title || ''} onChange={(e) => setFormState({ ...formState, title: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Degree / Specialization</label>
                      <input type="text" value={formState.description || ''} onChange={(e) => setFormState({ ...formState, description: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-muted mb-1">Years (e.g. 2023 - Present)</label>
                      <input type="text" value={formState.years || ''} onChange={(e) => setFormState({ ...formState, years: e.target.value })} className={inputClass} />
                    </div>
                  </>
                )}

                {(activeModal === 'create-skill' || activeModal === 'edit-skill') && (
                  <div>
                    <label className="block text-muted mb-1">Skill Name</label>
                    <input type="text" value={formState.name || ''} onChange={(e) => setFormState({ ...formState, name: e.target.value })} className={inputClass} />
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-line flex justify-between gap-2">
              {formState.id && activeModal.startsWith('edit') ? (
                <button
                  type="button"
                  onClick={() => deleteContent(`${ENDPOINTS[activeModal.replace('edit-', '')]}/${formState.id}`)}
                  className="px-3 py-1.5 bg-danger/15 text-danger border border-danger/40 hover:bg-danger hover:text-ink"
                  aria-label="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              ) : <div />}

              <div className="flex gap-2">
                <button type="button" onClick={closeModal} className="px-3 py-1.5 border border-line text-muted hover:text-ink">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving || uploading}
                  onClick={() => {
                    if (activeModal === 'settings') return saveContent('settings', 'PUT');
                    const [action, kind] = activeModal.split('-');
                    const base = ENDPOINTS[kind];
                    if (action === 'create') saveContent(base, 'POST');
                    else saveContent(`${base}/${formState.id}`, 'PUT');
                  }}
                  className="px-3 py-1.5 font-semibold bg-ink text-bg hover:bg-white disabled:opacity-50"
                >
                  {saving ? 'Saving...' : uploading ? 'Uploading...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
