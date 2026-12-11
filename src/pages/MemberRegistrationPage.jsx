import React from 'react';
import { Camera, CheckCircle2, Copy } from 'lucide-react';

export default function MemberRegistrationPage({
  congratsData,
  copied,
  setCopied,
  onResetCongrats,
  regError,
  onSubmit,
  registeredFamilies,
  regForm,
  setRegForm,
  activeFamilyTag,
  regAvatarFile,
  setRegAvatarFile,
  registering
}) {
  const selectedTag = regForm.family_tag || activeFamilyTag || (registeredFamilies[0]?.tag || '');

  return (
    <div style={{ maxWidth: '620px', margin: '0 auto' }}>
      {congratsData ? (
        <div style={{ background: 'linear-gradient(145deg, #064e3b 0%, #0f172a 100%)', border: '2px solid #10b981', borderRadius: '18px', padding: '32px 26px', textAlign: 'center' }}>
          <CheckCircle2 size={44} color="#34d399" style={{ marginBottom: '12px' }} />
          <h2 style={{ margin: '0 0 8px 0', fontSize: '25px', fontWeight: '800', color: '#ecfdf5' }}>
            Congratulations, {congratsData.name}!
          </h2>
          <p style={{ margin: '0 auto 18px auto', maxWidth: '440px', fontSize: '14px', color: '#d1fae5' }}>
            Your member registration is complete! Save your personal <strong>Member ID</strong> below:
          </p>

          <div style={{ backgroundColor: '#022c22', border: '1px dashed #fbbf24', borderRadius: '12px', padding: '16px', maxWidth: '340px', margin: '0 auto 20px auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#6ee7b7', textTransform: 'uppercase' }}>Your Member ID</div>
              <div style={{ fontFamily: 'monospace', fontSize: '26px', fontWeight: '800', color: '#fbbf24', letterSpacing: '2px' }}>
                {congratsData.memberCode}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(congratsData.memberCode);
                setCopied(true);
              }}
              style={{ backgroundColor: '#065f46', border: '1px solid #34d399', color: '#ecfdf5', padding: '7px 11px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: '700' }}
            >
              <Copy size={14} /> {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <button
            type="button"
            onClick={onResetCongrats}
            style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '11px 22px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}
          >
            Go to Enter Your Family
          </button>
        </div>
      ) : (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #10b981', borderRadius: '16px', padding: '28px' }}>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#34d399' }}>Member Registration</h2>
          <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
            Select your registered <strong>Family</strong> (or enter Family Tag/Name) and fill in your details to join the family smoothly.
          </p>

          {regError && (
            <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
              {regError}
            </div>
          )}

          <form id="member-registration-form" name="member_registration" method="post" action="#" onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
            {registeredFamilies.length > 0 ? (
              <div>
                <label htmlFor="fv-reg-family" style={{ fontSize: '12.5px', color: '#fbbf24', fontWeight: '700' }}>Select Registered Family *</label>
                <select
                  id="fv-reg-family"
                  name="family_tag"
                  required
                  value={selectedTag}
                  onChange={(e) => setRegForm({ ...regForm, family_tag: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #fbbf24', color: '#fff', marginTop: '4px' }}
                >
                  {registeredFamilies.map((f) => (
                    <option key={f.tag} value={f.tag}>{f.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label htmlFor="fv-reg-family-manual" style={{ fontSize: '12.5px', color: '#fbbf24', fontWeight: '700' }}>Family Name / Family Tag *</label>
                <input
                  id="fv-reg-family-manual"
                  name="family_tag"
                  required
                  placeholder="e.g., hazibari_1234 or Hazibari"
                  value={regForm.family_tag}
                  onChange={(e) => setRegForm({ ...regForm, family_tag: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #fbbf24', color: '#fff', marginTop: '4px' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: '#0f172a', padding: '12px', borderRadius: '10px', border: '1px solid #334155' }}>
              {regAvatarFile ? (
                <img src={URL.createObjectURL(regAvatarFile)} alt="Preview" style={{ width: '58px', height: '58px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #10b981' }} />
              ) : (
                <div style={{ width: '58px', height: '58px', borderRadius: '50%', backgroundColor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Camera size={24} color="#64748b" />
                </div>
              )}
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: '600', color: '#e2e8f0', marginBottom: '4px' }}>Profile Picture:</div>
                <input type="file" accept="image/*" onChange={(e) => setRegAvatarFile(e.target.files[0])} style={{ fontSize: '12px', color: '#cbd5e1' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="fv-reg-username" style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600' }}>Username *</label>
                <input
                  id="fv-reg-username"
                  name="member_username"
                  autoComplete="username"
                  required
                  placeholder="e.g., wasif_mahmud"
                  value={regForm.username}
                  onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }}
                />
              </div>
              <div>
                <label htmlFor="fv-reg-fullname" style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600' }}>Name *</label>
                <input
                  id="fv-reg-fullname"
                  name="full_name"
                  autoComplete="name"
                  required
                  placeholder="Enter full name"
                  value={regForm.full_name}
                  onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label htmlFor="fv-reg-father" style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600' }}>Father&apos;s Name *</label>
                <input
                  id="fv-reg-father"
                  name="father_name"
                  required
                  placeholder="Enter father's name"
                  value={regForm.father_name}
                  onChange={(e) => setRegForm({ ...regForm, father_name: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }}
                />
              </div>
              <div>
                <label htmlFor="fv-reg-mother" style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600' }}>Mother&apos;s Name *</label>
                <input
                  id="fv-reg-mother"
                  name="mother_name"
                  required
                  placeholder="Enter mother's name"
                  value={regForm.mother_name}
                  onChange={(e) => setRegForm({ ...regForm, mother_name: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="fv-reg-dob" style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600' }}>Date of Birth *</label>
              <input
                id="fv-reg-dob"
                name="birth_date"
                type="date"
                autoComplete="bday"
                required
                value={regForm.birth_date}
                onChange={(e) => setRegForm({ ...regForm, birth_date: e.target.value })}
                style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }}
              />
            </div>

            <button
              disabled={registering}
              type="submit"
              style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer', marginTop: '4px' }}
            >
              {registering ? 'Registering...' : 'Register Member'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}