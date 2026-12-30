import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Globe,
  Headphones,
  Handshake,
  Lightbulb,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  FacebookGlyph,
  InstagramGlyph,
  LinkedInGlyph,
  LogoMark,
  XGlyph,
  YoutubeGlyph,
} from '../components/icons';
import { isValidEmail } from '../utils/emailValidator.js';
import '../contact.css';

const TOPICS = [
  {
    id: 'general',
    label: 'General Inquiry',
    desc: 'Questions about plans, tools, or getting started.',
    eta: 'Within 4 hrs',
    channel: 'hello@createai.app',
    placeholder: 'Tell us what you’re working on and how we can help…',
    Icon: MessageSquare,
  },
  {
    id: 'feedback',
    label: 'Feature Idea',
    desc: 'Suggest a new AI generator, tone, or platform.',
    eta: 'Within 24 hrs',
    channel: 'ideas@createai.app',
    placeholder: 'Describe the feature or workflow you’d love to see in Create AI…',
    Icon: Lightbulb,
  },
  {
    id: 'partnership',
    label: 'Partnership',
    desc: 'Agencies, brand collaborations, or custom integrations.',
    eta: 'Within 6 hrs',
    channel: 'partners@createai.app',
    placeholder: 'Share a bit about your team, audience, or collaboration idea…',
    Icon: Handshake,
  },
  {
    id: 'support',
    label: 'Tech Support',
    desc: 'Report an issue with OTP, sign-in, or a generator.',
    eta: 'Within 2 hrs',
    channel: 'support@createai.app',
    placeholder: 'Include what happened and which tool you were using so we can help faster…',
    Icon: Wrench,
  },
];

const FAQS = [
  {
    q: 'How quickly does the Create AI team reply?',
    a: 'Support requests are prioritized and typically answered within 2 hours. General inquiries and partnership messages receive a reply within 4–6 business hours.',
  },
  {
    q: 'I didn’t receive my sign-up OTP email. What should I do?',
    a: 'Check your Spam/Promotions folder first. If it is not there, wait for the resend timer on the verification screen and request a fresh code — or send us a Tech Support message here.',
  },
  {
    q: 'Can agencies or teams collaborate on custom AI workflows?',
    a: 'Yes! Choose the Partnership topic above and share your team size and target platforms. We love building tailored workflows for content teams.',
  },
  {
    q: 'Are all 6 AI tools available right after signing up?',
    a: 'Yes. Once your account is ready, you can access Post, Caption, Image, Hashtag, Rewriter, and Post Ideas generators from one workspace.',
  },
];

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com', Icon: InstagramGlyph },
  { label: 'X', href: 'https://x.com', Icon: XGlyph },
  { label: 'LinkedIn', href: 'https://linkedin.com', Icon: LinkedInGlyph },
  { label: 'YouTube', href: 'https://youtube.com', Icon: YoutubeGlyph },
  { label: 'Facebook', href: 'https://facebook.com', Icon: FacebookGlyph },
];

const MAX_MSG_LENGTH = 600;

function generateTicketId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  const tag = Math.random().toString(36).slice(2, 4).toUpperCase();
  return `CAI-${tag}${num}`;
}

export default function ContactPage() {
  const [topicId, setTopicId] = useState('general');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [priority, setPriority] = useState('normal');
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [clockText, setClockText] = useState('');

  const activeTopic = useMemo(
    () => TOPICS.find((t) => t.id === topicId) || TOPICS[0],
    [topicId]
  );

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat(undefined, {
          hour: '2-digit',
          minute: '2-digit',
          weekday: 'short',
        }).format(new Date());
        setClockText(formatted);
      } catch {
        setClockText('Online now');
      }
    };
    updateClock();
    const id = setInterval(updateClock, 30000);
    return () => clearInterval(id);
  }, []);

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? '' : prev)), 2000);
    } catch {
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your name.');
      return;
    }
    if (!isValidEmail(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a short message (at least 10 characters).');
      return;
    }

    setSubmittedTicket({
      id: generateTicketId(),
      name: name.trim(),
      email: email.trim(),
      topic: activeTopic.label,
      eta: priority === 'priority' ? 'Within 1–2 hrs' : activeTopic.eta,
      channel: activeTopic.channel,
      priority,
    });
  };

  const resetForm = () => {
    setSubmittedTicket(null);
    setSubject('');
    setMessage('');
    setPriority('normal');
    setError('');
  };

  return (
    <div className="contact-page">
      {}
      <header className="contact-topbar">
        <Link to="/" className="contact-back-link">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Link to="/" className="contact-brand" aria-label="Create AI home">
          <LogoMark size={38} />
          <span className="font-head text-[20px] font-extrabold tracking-tight text-[#061B68]">
            Create <span className="text-[#075BFA]">AI</span>
          </span>
        </Link>
      </header>

      <main className="contact-container">
        {}
        <section className="contact-hero">
          <div className="contact-status-pill">
            <span className="contact-pulse-dot" aria-hidden="true" />
            <span>Support Online · Avg. reply {activeTopic.eta.toLowerCase()}</span>
          </div>
          <h1>
            Let’s Talk About Your <span>Next Idea</span>
          </h1>
          <p>
            Pick a topic below and our team will route your message straight to the right person —
            no endless forms, no bots, just clear answers.
          </p>
        </section>

        {}
        <section className="contact-topics" aria-label="Choose a contact topic">
          {TOPICS.map(({ id, label, desc, eta, Icon }) => {
            const isSelected = id === topicId;
            return (
              <button
                key={id}
                type="button"
                className={`contact-topic-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => {
                  setTopicId(id);
                  if (submittedTicket) setSubmittedTicket(null);
                }}
              >
                <div className="contact-topic-head">
                  <span className="contact-topic-icon">
                    <Icon size={18} />
                  </span>
                  <span className="contact-topic-eta">{eta}</span>
                </div>
                <strong>{label}</strong>
                <span className="contact-topic-desc">{desc}</span>
              </button>
            );
          })}
        </section>

        {}
        <section className="contact-bento">
          {}
          <aside className="contact-side">
            <div className="contact-info-card">
              <div className="contact-info-label">
                <Headphones size={15} /> Direct Channels
              </div>
              <h2>Reach us your way</h2>
              <p className="contact-info-sub">
                Tap any card below to copy instantly. For fastest routing on{' '}
                <strong>{activeTopic.label}</strong>, use the form.
              </p>

              <div className="contact-channel-list">
                <button
                  type="button"
                  className="contact-channel-item"
                  onClick={() => handleCopy('email', activeTopic.channel)}
                >
                  <div className="contact-channel-icon">
                    <Mail size={18} />
                  </div>
                  <div className="contact-channel-text">
                    <span>Email ({activeTopic.label})</span>
                    <strong>{activeTopic.channel}</strong>
                  </div>
                  <span className="contact-copy-badge">
                    {copiedKey === 'email' ? (
                      <>
                        <Check size={13} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Copy
                      </>
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  className="contact-channel-item"
                  onClick={() => handleCopy('phone', '+1 (555) 234-5678')}
                >
                  <div className="contact-channel-icon">
                    <Phone size={18} />
                  </div>
                  <div className="contact-channel-text">
                    <span>Phone / WhatsApp</span>
                    <strong>+1 (555) 234-5678</strong>
                  </div>
                  <span className="contact-copy-badge">
                    {copiedKey === 'phone' ? (
                      <>
                        <Check size={13} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Copy
                      </>
                    )}
                  </span>
                </button>

                <div className="contact-channel-item is-static">
                  <div className="contact-channel-icon">
                    <Globe size={18} />
                  </div>
                  <div className="contact-channel-text">
                    <span>Studio Location</span>
                    <strong>Remote-First · Worldwide</strong>
                  </div>
                </div>
              </div>

              <div className="contact-clock-strip">
                <div className="flex items-center gap-2">
                  <Clock size={15} />
                  <span>Local time</span>
                </div>
                <strong>{clockText || 'Online now'}</strong>
              </div>
            </div>

            <div className="contact-social-card">
              <div className="contact-social-head">
                <Sparkles size={15} />
                <span>Follow Create AI</span>
              </div>
              <div className="contact-social-row">
                {SOCIALS.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="contact-social-btn"
                    aria-label={`Create AI on ${label}`}
                  >
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            </div>
          </aside>

          {}
          <div className="contact-form-card">
            {submittedTicket ? (
              <div className="contact-ticket" role="status">
                <div className="contact-ticket-icon">
                  <CheckCircle2 size={32} />
                </div>
                <span className="contact-ticket-badge">Ticket #{submittedTicket.id}</span>
                <h2>Message Received!</h2>
                <p>
                  Thanks, <strong>{submittedTicket.name}</strong>. Your{' '}
                  <strong>{submittedTicket.topic}</strong> message is queued for{' '}
                  <strong>{submittedTicket.channel}</strong>.
                </p>

                <div className="contact-ticket-meta">
                  <div>
                    <span>Reply to</span>
                    <strong>{submittedTicket.email}</strong>
                  </div>
                  <div>
                    <span>Estimated reply</span>
                    <strong>{submittedTicket.eta}</strong>
                  </div>
                  <div>
                    <span>Priority</span>
                    <strong className="capitalize">{submittedTicket.priority}</strong>
                  </div>
                </div>

                <div className="contact-ticket-actions">
                  <button type="button" className="contact-submit-btn" onClick={resetForm}>
                    Send Another Message
                  </button>
                  <Link to="/post-generator" className="contact-secondary-btn">
                    Try Post Generator <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="contact-form-top">
                  <div>
                    <h2>Send a Message</h2>
                    <p>
                      Routing to <strong>{activeTopic.channel}</strong>
                    </p>
                  </div>
                  <div className="contact-priority-toggle" role="group" aria-label="Message priority">
                    <button
                      type="button"
                      className={priority === 'normal' ? 'is-active' : ''}
                      onClick={() => setPriority('normal')}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      className={priority === 'priority' ? 'is-active' : ''}
                      onClick={() => setPriority('priority')}
                    >
                      Urgent
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="contact-error" role="alert">
                    {error}
                  </div>
                )}

                <div className="contact-row">
                  <div className="contact-field">
                    <label htmlFor="contact-name">Full Name</label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      placeholder="Alex Carter"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-email">Email Address</label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="contact-row">
                  <div className="contact-field">
                    <label htmlFor="contact-phone">
                      Phone Number <span className="contact-optional">(Optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      placeholder="+1 234 567 8900"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="contact-field">
                    <label htmlFor="contact-subject">Subject</label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder={`${activeTopic.label} — brief title`}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>
                </div>

                <div className="contact-field">
                  <div className="contact-label-row">
                    <label htmlFor="contact-message">Message</label>
                    <span className="contact-char-count">
                      {message.length} / {MAX_MSG_LENGTH}
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    rows={5}
                    maxLength={MAX_MSG_LENGTH}
                    required
                    placeholder={activeTopic.placeholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <button type="submit" className="contact-submit-btn">
                  <Send size={16} />
                  Send {priority === 'priority' ? 'Urgent ' : ''}Message
                  <ArrowRight size={16} />
                </button>
              </form>
            )}
          </div>
        </section>

        {}
        <section className="contact-faq">
          <div className="contact-faq-head">
            <h2>Quick Answers</h2>
            <p>Common questions answered in seconds.</p>
          </div>
          <div className="contact-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`contact-faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="contact-faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <ChevronDown size={18} className="contact-faq-chevron" />
                  </button>
                  {isOpen && <div className="contact-faq-body">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
