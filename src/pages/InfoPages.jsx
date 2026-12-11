import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function InfoPages({ section, onBack }) {
  return (
    <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '28px', lineHeight: '1.7' }}>
      {section === 'about' && (
        <>
          <h2 style={{ marginTop: 0, color: '#38bdf8' }}>About Family Vault</h2>
          <p><strong>Family Vault</strong> (&quot;Keep your family in your heart&quot;) preserves family details, special dates, favourites, and pictures with personal Member ID protection.</p>
        </>
      )}

      {section === 'privacy' && (
        <>
          <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Privacy Policy &amp; Terms of Condition</h2>
          <ul>
            <li><strong>Dual Verification:</strong> Entering your family requires both the Family Secret Key and your personal Member ID.</li>
            <li><strong>Owner-Only Editing:</strong> Only the logged-in Member ID owner gets the edit icon beside their name to update their own profile, and only the family registrar can manage Grandfather &amp; Grandmother.</li>
          </ul>
        </>
      )}

      {section === 'concern' && (
        <>
          <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Our Family Concern &amp; Safety Promise</h2>
          <p>Each member controls only their own personal profile using their unique Member ID.</p>
        </>
      )}

      <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #334155' }}>
        <button
          type="button"
          onClick={onBack}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#0f172a', color: '#e2e8f0', border: '1px solid #334155', padding: '10px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
        >
          <ArrowLeft size={15} /> Back
        </button>
      </div>
    </div>
  );
}