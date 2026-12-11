import React from 'react';

export default function EnterFamilyPage({
  savedVaultProfiles,
  memberIdInput,
  setMemberIdInput,
  secretKeyInput,
  setSecretKeyInput,
  vaultError,
  onClearError,
  onSubmit,
  onQuickSelectMember
}) {
  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      <div style={{ backgroundColor: '#1e293b', border: '1px solid #38bdf8', borderRadius: '16px', padding: '28px' }}>
        <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#38bdf8' }}>Enter Your Family</h2>
        <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
          Enter your <strong>Member ID</strong> and <strong>Family Secret Key</strong> to view all family members and their details.
        </p>

        {savedVaultProfiles.length > 0 && (
          <div style={{ backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '10px', padding: '10px 12px', marginBottom: '14px' }}>
            <div style={{ fontSize: '11.5px', color: '#38bdf8', fontWeight: '700', marginBottom: '8px' }}>
              Saved Member ID &amp; Secret Key (Click to auto-fill):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {savedVaultProfiles.map((prof) => (
                <button
                  key={prof.memberId}
                  type="button"
                  onClick={() => {
                    setMemberIdInput(prof.memberId);
                    setSecretKeyInput(prof.secretKey);
                    onClearError();
                    if (onQuickSelectMember) onQuickSelectMember(prof);
                  }}
                  style={{ backgroundColor: '#1e293b', border: '1px solid #38bdf8', color: '#f8fafc', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                >
                  {prof.memberId} • {prof.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {vaultError && (
          <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
            {vaultError}
          </div>
        )}

        <form id="enter-family-vault-form" name="enter_family" method="post" action="#" onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div>
            <label htmlFor="fv-vault-member-id" style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Member ID *</label>
            <input
              id="fv-vault-member-id"
              name="member_id"
              type="text"
              autoComplete="username"
              required
              placeholder="e.g., FV-123456"
              value={memberIdInput}
              onChange={(e) => setMemberIdInput(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', fontFamily: 'monospace', fontSize: '15px', fontWeight: '700', marginTop: '5px' }}
            />
          </div>

          <div>
            <label htmlFor="fv-vault-secret-key" style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Secret Key *</label>
            <input
              id="fv-vault-secret-key"
              name="secret_key"
              type="password"
              autoComplete="current-password"
              required
              placeholder="Enter Family Secret Key"
              value={secretKeyInput}
              onChange={(e) => setSecretKeyInput(e.target.value)}
              style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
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
    </div>
  );
}