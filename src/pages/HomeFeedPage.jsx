import React from 'react';
import PublicFeed from '../PublicFeed';

export default function HomeFeedPage({
  members,
  onFollowToggle,
  onLoveToggle,
  followedIds,
  lovedIds,
  onSelectPublicMember
}) {
  return (
    <PublicFeed
      members={members}
      onFollowToggle={onFollowToggle}
      onLoveToggle={onLoveToggle}
      followedIds={followedIds}
      lovedIds={lovedIds}
      onSelectPublicMember={onSelectPublicMember}
    />
  );
}