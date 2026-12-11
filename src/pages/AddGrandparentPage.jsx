import React from 'react';
import { Crown, Camera, ArrowLeft } from 'lucide-react';

export default function AddGrandparentPage({
  grandparentRolePreset,
  memberForm,
  setMemberForm,
  avatarFile,
  setAvatarFile,
  savingMember,
  onSubmit,
  onBack
}) {
  return (
    <div style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)', border: '2px solid #fbbf24', borderRadius: '16px', padding: '26px' }}>
        <h2 style={{ margin: '0 0 16px 0', fontSize: '22px', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Crown size={22} /> Add {grandparentRolePreset} Profile
        </h2>

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: '#0f172a', padding: '12px', borderRadius: '10px', border: '1px solid #d97706' }}>
            {avatarFile ? (
              <img src={URL.createObjectURL(avatarFile)} alt="Preview" style={{ width: '58px', height: '58px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }} />
            ) : (
              <div style={{ width: '58px', height: '58px', borderRadius: '50%', backgroundColor: '#451a03', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={24} color="#fbbf24" /></div>
            )}
            <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} style={{ fontSize: '12px', color: '#fde68a' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input required placeholder={`${grandparentRolePreset} Name`} value={memberForm.full_name} onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
            <input type="date" value={memberForm.birth_date} onChange={(e) => setMemberForm({ ...memberForm, birth_date: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input placeholder="Father's Name" value={memberForm.father_name} onChange={(e) => setMemberForm({ ...memberForm, father_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
            <input placeholder="Mother's Name" value={memberForm.mother_name} onChange={(e) => setMemberForm({ ...memberForm, mother_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
          </div>

          <button disabled={savingMember} type="submit" style={{ backgroundColor: '#fbbf24', color: '#291d06', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer' }}>
            {savingMember ? 'Saving...' : `Save ${grandparentRolePreset} Profile`}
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