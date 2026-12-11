import React, { useState } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';

export default function Footer({ onNavigateSection }) {
  const [supportModal, setSupportModal] = useState(null); // 'contact' | 'report' | 'privacy_concern' | null
  const [senderEmail, setSenderEmail] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [supportSubmitted, setSupportSubmitted] = useState(false);

  const openModal = (type) => {
    setSenderEmail('');
    setSupportMessage('');
    setSupportSubmitted(false);
    setSupportModal(type);
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (!supportMessage.trim()) return;
    setSupportSubmitted(true);
    setTimeout(() => {
      setSupportModal(null);
      setSupportSubmitted(false);
      setSenderEmail('');
      setSupportMessage('');
    }, 1800);
  };

  const linkBtnStyle = {
    background: 'none',
    border: 'none',
    padding: 0,
    color: '#94a3b8',
    fontSize: '13.5px',
    cursor: 'pointer',
    textAlign: 'left',
    lineHeight: '1.5',
    transition: 'color 0.2s'
  };

  const colHeadingStyle = {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: '700',
    color: '#f8fafc',
    textAlign: 'left'
  };

  const colListStyle = {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'grid',
    gap: '8px',
    textAlign: 'left'
  };

  const modalTitleMap = {
    contact: 'Contact Us',
    report: 'Report a Problem',
    privacy_concern: 'Privacy Concerns'
  };

  const modalPlaceholderMap = {
    contact: 'Write your message or inquiry for the Family Vault team...',
    report: 'Describe the issue or bug you encountered...',
    privacy_concern: 'Share any privacy question or Secret Key / data concern...'
  };

  return (
    <>
      <footer
        style={{
          marginTop: '48px',
          paddingTop: '28px',
          paddingBottom: '12px',
          borderTop: '1px solid #1e293b',
          color: '#cbd5e1',
          textAlign: 'left'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '24px',
            marginBottom: '24px'
          }}
        >
          <div>
            <div
              style={{
                fontSize: '18px',
                fontWeight: '800',
                color: '#f8fafc',
                marginBottom: '8px',
                letterSpacing: '0.3px'
              }}
            >
              Family Vault ❤️
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '13.5px',
                color: '#94a3b8',
                lineHeight: '1.6'
              }}
            >
              Your Family, Your Memories, Your Privacy.
            </p>
          </div>

          <div>
            <h4 style={colHeadingStyle}>Company</h4>
            <ul style={colListStyle}>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('about')}
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('mission')}
                >
                  Our Mission
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('concern')}
                >
                  Family Concern
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={colHeadingStyle}>Legal</h4>
            <ul style={colListStyle}>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('privacy')}
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('terms')}
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => onNavigateSection?.('cookie_policy')}
                >
                  Cookie Policy
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={colHeadingStyle}>Support</h4>
            <ul style={colListStyle}>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => openModal('contact')}
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => openModal('report')}
                >
                  Report a Problem
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#38bdf8')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                  onClick={() => openModal('privacy_concern')}
                >
                  Privacy Concerns
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid #1e293b',
            paddingTop: '16px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
            color: '#64748b'
          }}
        >
          <span>© 2026 Family Vault. All rights reserved.</span>
          <span>support@familyvault.app</span>
        </div>
      </footer>

      {supportModal && (
        <div
          onClick={() => setSupportModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(2, 6, 23, 0.78)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1000
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '440px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '14px',
              padding: '22px',
              textAlign: 'left'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', color: '#f8fafc' }}>{modalTitleMap[supportModal]}</h3>
              <button
                type="button"
                onClick={() => setSupportModal(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {supportSubmitted ? (
              <div
                style={{
                  backgroundColor: '#064e3b',
                  border: '1px solid #10b981',
                  color: '#a7f3d0',
                  padding: '14px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={18} /> Thank you! Your message has been received.
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} style={{ display: 'grid', gap: '12px' }}>
                <input
                  type="email"
                  placeholder="Your email (optional, for reply)"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    color: '#f8fafc',
                    fontSize: '13.5px'
                  }}
                />
                <textarea
                  required
                  rows={4}
                  placeholder={modalPlaceholderMap[supportModal]}
                  value={supportMessage}
                  onChange={(e) => setSupportMessage(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    color: '#f8fafc',
                    fontSize: '13.5px',
                    resize: 'vertical'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#0284c7',
                    color: '#ffffff',
                    border: 'none',
                    padding: '10px 16px',
                    borderRadius: '9px',
                    fontSize: '13.5px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Send size={14} /> Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}