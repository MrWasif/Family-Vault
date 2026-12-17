import React, { useState, useEffect } from 'react';
import PublicFeed from '../PublicFeed';

export default function HomeFeedPage({
  members = [],
  onFollowToggle,
  onLoveToggle,
  followedIds,
  lovedIds,
  onSelectPublicMember
}) {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleSearchChange = (event) => {
      setSearchQuery(String(event?.detail || ''));
    };

    window.addEventListener('shiru-search-change', handleSearchChange);
    return () => {
      window.removeEventListener('shiru-search-change', handleSearchChange);
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMembers = normalizedQuery
    ? members.filter((member) => {
        const searchableText = [
          member?.full_name,
          member?.relation,
          member?.member_code,
          member?.favourite_colour,
          member?.favourite_food,
          member?.favourite_dress
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(normalizedQuery);
      })
    : members;

  return (
    <div className="shiru-home-feed-wrap">
      <PublicFeed
        members={filteredMembers}
        onFollowToggle={onFollowToggle}
        onLoveToggle={onLoveToggle}
        followedIds={followedIds}
        lovedIds={lovedIds}
        onSelectPublicMember={onSelectPublicMember}
      />
    </div>
  );
}