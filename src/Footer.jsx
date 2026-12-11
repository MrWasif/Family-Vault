import React, { useState } from 'react';
import { X, Send, CheckCircle2 } from 'lucide-react';

export default function Footer({ onNavigateSection }) {
  const [supportModal, setSupportModal] = useState(null);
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
    color: '#4c5b3e',
    fontSize: '13.5px',
    fontWeight: '500',
    cursor: 'pointer',
    textAlign: 'left',
    lineHeight: '1.5',
    transition: 'color 0.2s'
  };

  const colHeadingStyle = {
    margin: '0 0 12px 0',
    fontSize: '14px',
    fontWeight: '700',
    color: '#1c2414',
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
          padding: '26px 24px 18px 24px',
          backgroundColor: '#ffffff',
          border: '1px solid #d5dec8',
          borderRadius: '16px',
          color: '#2d3822',
          textAlign: 'left'
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: '24px',
            marginBottom: '22px'
          }}
        >
          <div>
            <div
              style={{
                fontSize: '18px',
                fontWeight: '800',
                color: '#4c6228',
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
                color: '#526044',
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
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => onNavigateSection?.('about')}
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => onNavigateSection?.('mission')}
                >
                  Our Mission
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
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
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => onNavigateSection?.('privacy')}
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => onNavigateSection?.('terms')}
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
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
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => openModal('contact')}
                >
                  Contact Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
                  onClick={() => openModal('report')}
                >
                  Report a Problem
                </button>
              </li>
              <li>
                <button
                  type="button"
                  style={linkBtnStyle}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#556b2f')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#4c5b3e')}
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
            borderTop: '1px solid #e3ead8',
            paddingTop: '14px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '8px',
            fontSize: '12.5px',
            color: '#617052'
          }}
        >
          <span>© 2026 Family Vault. All rights reserved.</span>
          <span style={{ color: '#4c6228', fontWeight: '600' }}>support@familyvault.app</span>
        </div>
      </footer>

      {supportModal && (
        <div
          onClick={() => setSupportModal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(28, 36, 20, 0.55)',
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
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5be',
              borderRadius: '14px',
              padding: '22px',
              textAlign: 'left',
              boxShadow: '0 10px 28px rgba(28, 36, 20, 0.18)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '17px', color: '#1c2414' }}>{modalTitleMap[supportModal]}</h3>
              <button
                type="button"
                onClick={() => setSupportModal(null)}
                style={{ background: 'none', border: 'none', color: '#526044', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {supportSubmitted ? (
              <div
                style={{
                  backgroundColor: '#eef3e6',
                  border: '1px solid #556b2f',
                  color: '#2f3e19',
                  padding: '14px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <CheckCircle2 size={18} color="#556b2f" /> Thank you! Your message has been received.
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
                    backgroundColor: '#ffffff',
                    border: '1px solid #b8c6a6',
                    color: '#1c2414',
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
                    backgroundColor: '#ffffff',
                    border: '1px solid #b8c6a6',
                    color: '#1c2414',
                    fontSize: '13.5px',
                    resize: 'vertical'
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: '#556b2f',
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