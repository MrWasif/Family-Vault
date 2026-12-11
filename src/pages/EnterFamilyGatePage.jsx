import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function EnterFamilyGatePage({
  secretKeyInput,
  setSecretKeyInput,
  memberIdInput,
  setMemberIdInput,
  vaultError,
  onSubmit,
  onBack
}) {
  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      <div style={{ backgroundColor: '#1e293b', border: '1px solid #38bdf8', borderRadius: '16px', padding: '28px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#38bdf8' }}>Enter Your Family</h2>
        <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
          Enter your <strong>Family Secret Key</strong> and your <strong>Member ID</strong> to open your family details.
        </p>

        {vaultError && (
          <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
            {vaultError}
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Secret Key *</label>
            <input
              type="text"
              required
              placeholder="Enter Family Secret Key"
              value={secretKeyInput}
              onChange={(e) => setSecretKeyInput(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Member ID *</label>
            <input
              type="text"
              required
              placeholder="e.g., FV-123456"
              value={memberIdInput}
              onChange={(e) => setMemberIdInput(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', fontFamily: 'monospace', fontSize: '15px', fontWeight: '700', marginTop: '5px' }}
            />
          </div>

          <button
            type="submit"
            style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer', marginTop: '4px' }}
          >
            Open Family Details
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