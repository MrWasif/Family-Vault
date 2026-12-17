import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { Bell, Check, X, UserMinus, Edit3, Shield, Users } from 'lucide-react';

export default function FamilyAccessPanel({ currentUser }) {
  const isAdmin = currentUser?.role === 'admin';

  const [pendingRequests, setPendingRequests] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [activeTab, setActiveTab] = useState(isAdmin ? 'requests' : 'my_profile');

  // Member self-edit state (only allowed for own profile)
  const [myFullName, setMyFullName] = useState(currentUser?.full_name || currentUser?.username || '');
  const [myPhone, setMyPhone] = useState(currentUser?.phone_number || '');
  const [myEmail, setMyEmail] = useState(currentUser?.email || '');

  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadFamilyData = useCallback(async () => {
    setErrorMessage('');
    try {
      const { data: allUsers, error } = await supabase
        .from('app_users')
        .select('id, username, full_name, phone_number, email, role, approval_status, created_at')
        .order('created_at', { ascending: false });

      if (error) {
        setErrorMessage('Could not load family list: ' + error.message);
        return;
      }

      const list = Array.isArray(allUsers) ? allUsers : [];
      setPendingRequests(list.filter((u) => u.approval_status === 'pending'));
      setFamilyMembers(list.filter((u) => u.approval_status === 'approved'));

      const me = list.find((u) => u.id === currentUser?.id);
      if (me) {
        setMyFullName(me.full_name || me.username || '');
        setMyPhone(me.phone_number || '');
        setMyEmail(me.email || '');
      }
    } catch (err) {
      setErrorMessage('Unexpected error: ' + err.message);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    loadFamilyData();
  }, [loadFamilyData]);

  // Admin: Approve pending member request
  const handleApproveMember = async (memberId) => {
    if (!isAdmin) return;
    setBusyId(memberId);
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase
      .from('app_users')
      .update({ approval_status: 'approved', updated_at: new Date().toISOString() })
      .eq('id', memberId);

    setBusyId(null);
    if (error) {
      return setErrorMessage('Failed to approve member: ' + error.message);
    }

    setStatusMessage('Member approved and added to the family.');
    await loadFamilyData();
  };

  // Admin: Decline pending member request (cannot enter family)
  const handleDeclineMember = async (memberId) => {
    if (!isAdmin) return;
    setBusyId(memberId);
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase
      .from('app_users')
      .update({ approval_status: 'declined', updated_at: new Date().toISOString() })
      .eq('id', memberId);

    setBusyId(null);
    if (error) {
      return setErrorMessage('Failed to decline request: ' + error.message);
    }

    setStatusMessage('Member request declined.');
    await loadFamilyData();
  };

  // Admin: Remove an existing member from Edit Family (does NOT edit member profile details)
  const handleRemoveMember = async (member) => {
    if (!isAdmin) return;
    if (member.id === currentUser?.id) {
      return setErrorMessage('Admin cannot remove their own account here.');
    }

    setBusyId(member.id);
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase
      .from('app_users')
      .update({ approval_status: 'removed', updated_at: new Date().toISOString() })
      .eq('id', member.id);

    setBusyId(null);
    if (error) {
      return setErrorMessage('Failed to remove member: ' + error.message);
    }

    setStatusMessage(`${member.username || 'Member'} removed from family.`);
    await loadFamilyData();
  };

  // Strict guard: Members can only update their own information (id === currentUser.id)
  const handleSaveOwnProfile = async (e) => {
    e.preventDefault();
    if (!currentUser?.id) return;

    setBusyId(currentUser.id);
    setErrorMessage('');
    setStatusMessage('');

    const { error } = await supabase
      .from('app_users')
      .update({
        full_name: myFullName.trim(),
        phone_number: myPhone.trim(),
        email: myEmail.trim(),
        updated_at: new Date().toISOString()
      })
      .eq('id', currentUser.id);

    setBusyId(null);
    if (error) {
      return setErrorMessage('Could not update your information: ' + error.message);
    }

    setStatusMessage('Your own information has been updated.');
    await loadFamilyData();
  };

  return (
    <div style={{ padding: '16px', color: '#ffffff' }}>
      {/* Top Notification & Section Switcher */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
        {isAdmin && (
          <>
            <button
              type="button"
              onClick={() => setActiveTab('requests')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '10px',
                cursor: 'pointer',
                background: activeTab === 'requests' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff'
              }}
            >
              <Bell size={15} />
              <span>Notifications ({pendingRequests.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('edit_family')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '10px',
                cursor: 'pointer',
                background: activeTab === 'edit_family' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff'
              }}
            >
              <Users size={15} />
              <span>Edit Family</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setActiveTab('my_profile')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 14px',
            borderRadius: '10px',
            cursor: 'pointer',
            background: activeTab === 'my_profile' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.2)',
            color: '#fff'
          }}
        >
          <Edit3 size={15} />
          <span>My Information</span>
        </button>
      </div>

      {statusMessage && (
        <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(34,197,94,0.15)', color: '#86efac', fontSize: '13px' }}>
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.15)', color: '#fca5a5', fontSize: '13px' }}>
          {errorMessage}
        </div>
      )}

      {/* 1. ADMIN NOTIFICATIONS: APPROVE OR DECLINE PENDING MEMBERS */}
      {isAdmin && activeTab === 'requests' && (
        <div>
          <h3 style={{ margin: '0 0 12px', fontSize: '16px' }}>Pending Join Requests</h3>
          {pendingRequests.length === 0 ? (
            <p style={{ color: '#a1a1aa', fontSize: '13px' }}>No pending member requests.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pendingRequests.map((reqUser) => (
                <div
                  key={reqUser.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px',
                    borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.12)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px' }}>{reqUser.username || 'New Member'}</div>
                    <div style={{ fontSize: '12px', color: '#a1a1aa' }}>
                      {reqUser.phone_number || ''} {reqUser.email ? `• ${reqUser.email}` : ''}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      disabled={busyId === reqUser.id}
                      onClick={() => handleApproveMember(reqUser.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: 'rgba(34,197,94,0.2)',
                        border: '1px solid rgba(34,197,94,0.5)',
                        color: '#86efac',
                        fontWeight: 600
                      }}
                    >
                      <Check size={14} />
                      <span>Approve</span>
                    </button>

                    <button
                      type="button"
                      disabled={busyId === reqUser.id}
                      onClick={() => handleDeclineMember(reqUser.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        background: 'rgba(239,68,68,0.2)',
                        border: '1px solid rgba(239,68,68,0.5)',
                        color: '#fca5a5',
                        fontWeight: 600
                      }}
                    >
                      <X size={14} />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. EDIT FAMILY: REMOVE MEMBERS ONLY (NO PROFILE DETAIL EDITING FOR ADMIN) */}
      {isAdmin && activeTab === 'edit_family' && (
        <div>
          <h3 style={{ margin: '0 0 6px', fontSize: '16px' }}>Edit Family</h3>
          <p style={{ margin: '0 0 12px', fontSize: '12px', color: '#a1a1aa' }}>
            Admin can remove members here, but cannot edit any member&apos;s profile details.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {familyMembers.map((member) => (
              <div
                key={member.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.12)'
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{member.username || member.full_name}</span>
                    {member.role === 'admin' && <Shield size={13} />}
                  </div>
                  <div style={{ fontSize: '12px', color: '#a1a1aa' }}>
                    Role: {member.role} • {member.email || member.phone_number || 'Member'}
                  </div>
                </div>

                {member.id !== currentUser?.id && (
                  <button
                    type="button"
                    disabled={busyId === member.id}
                    onClick={() => handleRemoveMember(member)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '7px 12px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      background: 'rgba(239,68,68,0.18)',
                      border: '1px solid rgba(239,68,68,0.45)',
                      color: '#fca5a5',
                      fontWeight: 600
                    }}
                  >
                    <UserMinus size={14} />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. MEMBER OWN PROFILE ONLY (NO OTHER MEMBER EDITING ALLOWED) */}
      {activeTab === 'my_profile' && (
        <form onSubmit={handleSaveOwnProfile} style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '420px' }}>
          <h3 style={{ margin: 0, fontSize: '16px' }}>Edit My Information</h3>
          <p style={{ margin: 0, fontSize: '12px', color: '#a1a1aa' }}>
            Members can only edit their own information.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Full Name</label>
            <input
              type="text"
              value={myFullName}
              onChange={(e) => setMyFullName(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: '#111318', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Phone Number</label>
            <input
              type="text"
              value={myPhone}
              onChange={(e) => setMyPhone(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: '#111318', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', marginBottom: '4px' }}>Email</label>
            <input
              type="email"
              value={myEmail}
              onChange={(e) => setMyEmail(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', background: '#111318', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}
            />
          </div>

          <button
            type="submit"
            disabled={busyId === currentUser?.id}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              cursor: 'pointer',
              background: 'rgba(255,255,255,0.14)',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#fff',
              fontWeight: 700
            }}
          >
            {busyId === currentUser?.id ? 'Saving...' : 'Save My Info'}
          </button>
        </form>
      )}
    </div>
  );
}