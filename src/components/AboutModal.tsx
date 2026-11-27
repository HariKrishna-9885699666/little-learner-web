import { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Code2,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  User,
  UserRound,
  X,
} from 'lucide-react';

const LINKS = [
  {
    label: 'GitHub',
    href: 'https://github.com/HariKrishna-9885699666',
    Icon: Code2,
  },
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/anemharikrishna',
    Icon: Briefcase,
  },
  {
    label: 'Blog',
    href: 'https://hashnode.com/@HariKrishna-9885699666',
    Icon: BookOpen,
  },
  {
    label: 'Portfolio',
    href: 'https://harikrishna.is-a-good.dev',
    Icon: Globe,
  },
];

export function AboutFloatingButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="about-fab"
        onClick={() => setOpen(true)}
        aria-label="About creator Hari Krishna Anem"
        title="About Hari Krishna Anem"
      >
        <UserRound size={21} strokeWidth={2.2} aria-hidden="true" />
      </button>

      {open ? (
        <div className="modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <div
            className="modal about-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="about-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="about-modal__head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="avatar-badge" style={{ width: 44, height: 44, borderRadius: 14 }}>
                  <User size={22} />
                </span>
                <div>
                  <h2 id="about-modal-title">Hari Krishna Anem</h2>
                  <p className="muted" style={{ fontSize: '0.84rem' }}>
                    Creator · Little Learner IMO
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--icon"
                onClick={() => setOpen(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <div className="about-section">
              <div className="about-section__title">Personal Information</div>
              <dl className="about-dl">
                <div className="about-dl__row">
                  <dt>
                    <User size={15} aria-hidden="true" /> Name
                  </dt>
                  <dd>Hari Krishna Anem</dd>
                </div>
                <div className="about-dl__row">
                  <dt>
                    <GraduationCap size={15} aria-hidden="true" /> Education
                  </dt>
                  <dd>B.Tech (CSIT)</dd>
                </div>
                <div className="about-dl__row">
                  <dt>
                    <MapPin size={15} aria-hidden="true" /> Location
                  </dt>
                  <dd>Hyderabad, India</dd>
                </div>
              </dl>
            </div>

            <div className="about-section">
              <div className="about-section__title">Contact Details</div>
              <dl className="about-dl">
                <div className="about-dl__row">
                  <dt>
                    <Phone size={15} aria-hidden="true" /> Phone
                  </dt>
                  <dd>
                    <a href="tel:+919885699666">+91 9885699666</a>
                  </dd>
                </div>
                <div className="about-dl__row">
                  <dt>
                    <Mail size={15} aria-hidden="true" /> Email
                  </dt>
                  <dd>
                    <a href="mailto:anemharikrishna@gmail.com">anemharikrishna@gmail.com</a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="about-section">
              <div className="about-section__title">Social &amp; Professional Links</div>
              <div className="about-links">
                {LINKS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="about-link-chip"
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{label}</span>
                    <ExternalLink size={13} style={{ marginLeft: 'auto', opacity: 0.65 }} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
