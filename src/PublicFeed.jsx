import React, { useState } from 'react';
import { Search, Heart, Users, Eye, User } from 'lucide-react';

export default function PublicFeed({
  members,
  onFollowToggle,
  onLoveToggle,
  followedIds,
  lovedIds,
  onSelectPublicMember
}) {
  const [searchUsername, setSearchUsername] = useState('');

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
      {/* TOP SEARCH BAR FOR PUBLIC FIGURES USERNAME */}
      <div style={{
        backgroundColor: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '14px',
        padding: '14px 18px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <Search size={19} color="#38bdf8" />
        <input
          type="text"
          placeholder="Search public figure by username..."
          value={searchUsername}
          onChange={(e) => setSearchUsername(e.target.value)}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f8fafc',
            fontSize: '15px'
          }}
        />
        {searchUsername && (
          <button
            type="button"
            onClick={() => setSearchUsername('')}
            style={{
              backgroundColor: '#0f172a',
              color: '#94a3b8',
              border: '1px solid #334155',
              padding: '4px 10px',
              borderRadius: '6px',
              fontSize: '12px',
              cursor: 'pointer'
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* PUBLIC PROFILES GRID */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: '#e2e8f0' }}>
          Public Profiles ({filteredProfiles.length})
        </h3>
      </div>

      {filteredProfiles.length === 0 ? (
        <div style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '14px',
          padding: '32px',
          textAlign: 'center',
          color: '#94a3b8',
          fontSize: '14px'
        }}>
          No public profile found matching "{searchUsername}".
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: '16px' }}>
          {filteredProfiles.map((m) => (
            <div
              key={m.id}
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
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
                    style={{ width: '74px', height: '74px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #38bdf8', display: 'block', margin: '0 auto 10px auto' }}
                  />
                ) : (
                  <div style={{ width: '74px', height: '74px', borderRadius: '50%', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto', border: '1px solid #334155' }}>
                    <User size={30} color="#64748b" />
                  </div>
                )}

                <div style={{ fontWeight: '700', fontSize: '16px', color: '#f8fafc' }}>
                  {m.full_name}
                </div>
                {m.username && (
                  <div style={{ fontSize: '12.5px', color: '#38bdf8', fontWeight: '600', marginTop: '2px' }}>
                    @{m.username}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '14px' }}>
                <button
                  type="button"
                  onClick={() => onFollowToggle(m)}
                  style={{
                    backgroundColor: followedIds.includes(m.id) ? '#0284c7' : '#0f172a',
                    color: '#fff',
                    border: '1px solid #334155',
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
                    backgroundColor: lovedIds.includes(m.id) ? '#be123c' : '#0f172a',
                    color: '#fff',
                    border: '1px solid #334155',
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

                <span style={{ fontSize: '11.5px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px' }}>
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