import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function FamilyRegistrationPage({
  famRegName,
  setFamRegName,
  famRegSecretKey,
  setFamRegSecretKey,
  famRegError,
  famRegSuccess,
  onSubmit,
  onBack
}) {
  return (
    <div style={{ maxWidth: '540px', margin: '0 auto' }}>
      <div style={{ backgroundColor: '#1e293b', border: '1px solid #fbbf24', borderRadius: '16px', padding: '28px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#fbbf24' }}>Family Registration</h2>
        <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
          Register a new family with its own <strong>Family Name</strong> and 5-character <strong>Family Secret Key</strong>.
        </p>

        {famRegError && (
          <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
            {famRegError}
          </div>
        )}

        {famRegSuccess && (
          <div style={{ backgroundColor: '#064e3b', border: '1px solid #10b981', color: '#6ee7b7', padding: '12px 14px', borderRadius: '8px', fontSize: '13.5px', fontWeight: '600', marginBottom: '14px' }}>
            {famRegSuccess}
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Name *</label>
            <input
              required
              placeholder="e.g., Hazibari"
              value={famRegName}
              onChange={(e) => setFamRegName(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Secret Key (5 characters) *</label>
            <input
              type="text"
              maxLength={5}
              required
              placeholder="Enter 5-character secret key"
              value={famRegSecretKey}
              onChange={(e) => setFamRegSecretKey(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
            />
          </div>

          <button
            type="submit"
            style={{ backgroundColor: '#fbbf24', color: '#291d06', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer', marginTop: '4px' }}
          >
            Register Family
          </button>
        </form>
      </div>

      <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #1e293b' }}>
        <button
          type="button"
          onClick={onBack}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', padding: '10px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
        >
          <ArrowLeft size={15} /> Back
        </button>
      </div>
    </div>
  );
}