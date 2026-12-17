import React, { useState, useEffect } from 'react';
import { Heart, Users, Eye, User } from 'lucide-react';

export default function PublicFeed({
  members = [],
  onFollowToggle,
  onLoveToggle,
  followedIds = [],
  lovedIds = [],
  onSelectPublicMember
}) {
  const [searchUsername, setSearchUsername] = useState('');

  useEffect(() => {
    const handleTopSearchChange = (event) => {
      setSearchUsername(String(event?.detail || ''));
    };

    window.addEventListener('shiru-search-change', handleTopSearchChange);
    return () => {
      window.removeEventListener('shiru-search-change', handleTopSearchChange);
    };
  }, []);

  const publicProfiles = members.filter(
    (m) => m.is_public && !['grandfather', 'grandmother'].includes((m.relation || '').toLowerCase())
  );

  const query = searchUsername.trim().toLowerCase().replace(/^@/, '');

  const filteredProfiles = publicProfiles.filter((m) => {
    if (!query) return true;
    const uname = (m.username || '').toLowerCase();
    const fname = (m.full_name || '').toLowerCase();
    return uname.includes(query) || fname.includes(query);
  });

  return (
    <div>
      {filteredProfiles.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#ffffff' }}>
            Public Profiles ({filteredProfiles.length})
          </h3>
        </div>
      )}

      {filteredProfiles.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '16px' }}>
          {filteredProfiles.map((m) => (
            <div
              key={m.id}
              style={{
                backgroundColor: '#121216',
                border: '1px solid #3a3a44',
                borderRadius: '16px',
                padding: '18px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div onClick={() => onSelectPublicMember(m)} style={{ cursor: 'pointer' }}>
                {m.avatar_url ? (
                  <img
                    src={m.avatar_url}
                    alt={m.full_name}
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid rgba(255, 255, 255, 0.55)',
                      display: 'block',
                      margin: '0 auto 10px auto'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '50%',
                      backgroundColor: '#0b0b0e',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 10px auto',
                      border: '1px solid #3a3a44'
                    }}
                  >
                    <User size={30} color="#d4d4d8" />
                  </div>
                )}

                <div style={{ fontWeight: '700', fontSize: '16px', color: '#ffffff' }}>
                  {m.full_name}
                </div>
                {m.username && (
                  <div style={{ fontSize: '12.5px', color: '#d4d4d8', fontWeight: '600', marginTop: '2px' }}>
                    @{m.username}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => onFollowToggle(m)}
                  style={{
                    backgroundColor: followedIds.includes(m.id) ? '#27272e' : '#0b0b0e',
                    color: '#ffffff',
                    border: '1px solid #4d4d59',
                    padding: '5px 10px',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Users size={12} /> {m.followers_count || 0}
                </button>

                <button
                  type="button"
                  onClick={() => onLoveToggle(m)}
                  style={{
                    backgroundColor: lovedIds.includes(m.id) ? '#27272e' : '#0b0b0e',
                    color: '#ffffff',
                    border: '1px solid #4d4d59',
                    padding: '5px 10px',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Heart size={12} /> {m.loves_count || 0}
                </button>

                <span style={{ fontSize: '11.5px', color: '#d4d4d8', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Eye size={12} /> {m.views_count || 0}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}