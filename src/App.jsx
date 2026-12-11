import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import AuthScreen from './AuthScreen';
import Sidebar from './Sidebar';
import PublicFeed from './PublicFeed';
import PrivateVaultView from './PrivateVaultView';
import { Bell, X, User, Camera, ArrowLeft, Check, KeyRound, Plus, Edit3, Sparkles, Palette, Utensils, Shirt, FileText, Image as ImageIcon, Save, ShieldCheck, Trash2, Crown, CheckCircle2, Copy, Globe, Lock } from 'lucide-react';

const SESSION_KEY = 'fv_app_session_v1';
const SAVED_CREDENTIALS_KEY = 'fv_saved_vault_credentials_v1';

const COLOUR_CHOICES = ['Black', 'White', 'Blue', 'Red', 'Green', 'Purple', 'Silver', 'Yellow'];
const FOOD_CHOICES = ['Kacchi Biryani', 'Hilsha Fish', 'Beef Tehari', 'Polao & Chicken', 'Burger', 'Pizza', 'Pitha', 'Ice Cream'];
const DRESS_CHOICES = ['Panjabi', 'Saree', 'Shirt & Pant', 'T-Shirt & Jeans', 'Salwar Kameez', 'Suit'];

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadSavedVaultCredentials() {
  try {
    const raw = localStorage.getItem(SAVED_CREDENTIALS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function generateUniqueMemberId() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `FV-${randomPart}`;
}

function generateFamilyTag(name) {
  const clean = (name || 'FAMILY').trim().toLowerCase().replace(/\s+/g, '_');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${clean}_${rand}`;
}

function toggleChoiceValue(currentStr, choice) {
  const list = (currentStr || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (list.includes(choice)) {
    return list.filter((item) => item !== choice).join(', ');
  }
  return [...list, choice].join(', ');
}

function parseSpecialDatesList(member) {
  if (!member) return [{ date: '', description: '' }];
  const rawDesc = member.special_date_description || '';
  if (rawDesc.startsWith('JSON_DATES:')) {
    try {
      const parsed = JSON.parse(rawDesc.replace('JSON_DATES:', ''));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.warn(e);
    }
  }
  if (member.special_date || member.special_date_description) {
    return [{ date: member.special_date || '', description: member.special_date_description || '' }];
  }
  return [{ date: '', description: '' }];
}

async function hashText(text) {
  try {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(text);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch (err) {
    console.warn(err);
  }
  return btoa(encodeURIComponent(text));
}

function BottomBackBar({ onClick }) {
  return (
    <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'flex-start' }}>
      <button
        type="button"
        onClick={onClick}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          backgroundColor: '#1e293b',
          color: '#e2e8f0',
          border: '1px solid #334155',
          padding: '10px 18px',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: '600',
          cursor: 'pointer'
        }}
      >
        <ArrowLeft size={15} /> Back
      </button>
    </div>
  );
}

export default function App() {
  const initialSession = loadSavedSession();
  const initialVaultCreds = loadSavedVaultCredentials();

  const [currentUser, setCurrentUser] = useState(initialSession.currentUser || null);
  const [activeSection, setActiveSection] = useState(initialSession.activeSection || 'home');
  const [members, setMembers] = useState([]);
  const [memories, setMemories] = useState([]);

  const [isAuthorized, setIsAuthorized] = useState(Boolean(initialSession.isAuthorized));
  const [loggedInMemberId, setLoggedInMemberId] = useState(initialSession.loggedInMemberId || null);
  const [isFamilyCreator, setIsFamilyCreator] = useState(Boolean(initialSession.isFamilyCreator));
  const [vaultError, setVaultError] = useState('');
  const [familyName, setFamilyName] = useState(initialSession.familyName || 'Our Beloved Family');
  const [activeFamilyTag, setActiveFamilyTag] = useState(initialSession.activeFamilyTag || '');

  const [registeredFamilies, setRegisteredFamilies] = useState(() => {
    try {
      const saved = localStorage.getItem('fv_registered_families');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [famRegName, setFamRegName] = useState('');
  const [famRegSecretKey, setFamRegSecretKey] = useState('');
  const [famRegSuccess, setFamRegSuccess] = useState('');
  const [famRegError, setFamRegError] = useState('');

  const [regForm, setRegForm] = useState({
    family_tag: '',
    username: '',
    full_name: '',
    father_name: '',
    mother_name: '',
    birth_date: ''
  });
  const [regAvatarFile, setRegAvatarFile] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState('');
  const [congratsData, setCongratsData] = useState(null);
  const [copied, setCopied] = useState(false);

  const [secretKeyInput, setSecretKeyInput] = useState(initialVaultCreds.secretKey || '');
  const [memberIdInput, setMemberIdInput] = useState(initialVaultCreds.memberId || '');

  const [selectedMemberId, setSelectedMemberId] = useState(initialSession.selectedMemberId || null);
  const [selectedMemberFallback, setSelectedMemberFallback] = useState(initialSession.selectedMemberFallback || null);
  const [grandparentRolePreset, setGrandparentRolePreset] = useState('Grandfather');
  const [viewMode, setViewMode] = useState(initialSession.viewMode || 'list');

  const [followedIds, setFollowedIds] = useState([]);
  const [lovedIds, setLovedIds] = useState([]);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newSecretKey, setNewSecretKey] = useState('');
  const [keySavedMsg, setKeySavedMsg] = useState(false);

  const [showPicturesPanel, setShowPicturesPanel] = useState(true);
  const [specialDatesList, setSpecialDatesList] = useState([{ date: '', description: '' }]);
  const [memberForm, setMemberForm] = useState({
    full_name: '',
    relation: 'Family Member',
    gender: 'Male',
    father_name: '',
    mother_name: '',
    birth_date: '',
    favourite_colour: '',
    favourite_food: '',
    favourite_dress: '',
    is_public: false,
    avatar_url: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [savingMember, setSavingMember] = useState(false);
  const [editSavedNotice, setEditSavedNotice] = useState('');

  const [showAddMemory, setShowAddMemory] = useState(false);
  const [memoryForm, setMemoryForm] = useState({ title: '', description: '', event_date: '', uploaded_by: '' });
  const [mediaFile, setMediaFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    try {
      if (!currentUser) {
        localStorage.removeItem(SESSION_KEY);
      } else {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            currentUser,
            activeSection,
            isAuthorized,
            loggedInMemberId,
            isFamilyCreator,
            familyName,
            activeFamilyTag,
            selectedMemberId,
            selectedMemberFallback,
            viewMode
          })
        );
      }
    } catch (e) {
      console.warn(e);
    }
  }, [
    currentUser,
    activeSection,
    isAuthorized,
    loggedInMemberId,
    isFamilyCreator,
    familyName,
    activeFamilyTag,
    selectedMemberId,
    selectedMemberFallback,
    viewMode
  ]);

  useEffect(() => {
    if (currentUser) {
      if (currentUser.family_name && !initialSession.familyName) {
        setFamilyName(currentUser.family_name);
      }
      fetchData();
    }
  }, [currentUser]);

  useEffect(() => {
    if (viewMode === 'edit_profile' && selectedMemberId && members.length > 0 && !memberForm.full_name) {
      const fresh = members.find((m) => m.id === selectedMemberId);
      if (fresh) {
        setSpecialDatesList(parseSpecialDatesList(fresh));
        setMemberForm({
          full_name: fresh.full_name || '',
          relation: fresh.relation || `Family Member::${activeFamilyTag}`,
          gender: fresh.gender || 'Male',
          father_name: fresh.father_name || '',
          mother_name: fresh.mother_name || '',
          birth_date: fresh.birth_date || '',
          favourite_colour: fresh.favourite_colour || '',
          favourite_food: fresh.favourite_food || '',
          favourite_dress: fresh.favourite_dress || '',
          is_public: Boolean(fresh.is_public),
          avatar_url: fresh.avatar_url || ''
        });
      }
    }
  }, [viewMode, selectedMemberId, members]);

  const saveFamiliesList = (list) => {
    setRegisteredFamilies(list);
    try {
      localStorage.setItem('fv_registered_families', JSON.stringify(list));
    } catch (e) {
      console.warn(e);
    }
  };

  const persistVaultCredentials = (memberIdVal, secretKeyVal) => {
    try {
      localStorage.setItem(
        SAVED_CREDENTIALS_KEY,
        JSON.stringify({
          memberId: memberIdVal || '',
          secretKey: secretKeyVal || ''
        })
      );
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchData = async () => {
    try {
      const { data: membersData } = await supabase
        .from('family_members')
        .select('*')
        .order('created_at', { ascending: false });
      if (membersData) setMembers(membersData);

      const { data: memoriesData } = await supabase
        .from('family_memories')
        .select('*')
        .order('created_at', { ascending: false });
      if (memoriesData) setMemories(memoriesData);
    } catch (err) {
      console.warn(err);
    }
  };

  if (!currentUser) {
    return <AuthScreen onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  const getMemberFamilyTag = (member) => {
    const rel = member?.relation || '';
    if (rel.includes('::')) {
      return rel.split('::')[1] || '';
    }
    return 'default_family';
  };

  const getCleanRelation = (member) => {
    const rel = member?.relation || '';
    return rel.split('::')[0] || 'Family Member';
  };

  const isGrandparentRole = (rel) => {
    const base = (rel || '').split('::')[0].toLowerCase();
    return ['grandfather', 'grandmother'].includes(base);
  };

  const selectedMember = selectedMemberId
    ? members.find((m) => m.id === selectedMemberId) || selectedMemberFallback
    : null;

  const canEditMember = (member) => {
    if (!member) return false;
    if (isGrandparentRole(member.relation)) {
      return isFamilyCreator;
    }
    return member.id === loggedInMemberId;
  };

  const handleFamilyRegistrationSubmit = async (e) => {
    e.preventDefault();
    setFamRegError('');
    setFamRegSuccess('');

    if (!famRegName.trim()) {
      return setFamRegError('Please enter a Family Name.');
    }
    if (famRegSecretKey.length !== 5) {
      return setFamRegError('Family Secret Key must be exactly 5 characters.');
    }

    const secretHash = await hashText(famRegSecretKey.trim());
    const newTag = generateFamilyTag(famRegName.trim());

    if (currentUser.id) {
      await supabase
        .from('app_users')
        .update({
          family_name: famRegName.trim(),
          secret_key_hash: secretHash,
          security_hint: secretHash
        })
        .eq('id', currentUser.id);
    }

    const newFamilyEntry = {
      tag: newTag,
      name: famRegName.trim(),
      secretHash
    };

    const updatedFamilies = [newFamilyEntry, ...registeredFamilies];
    saveFamiliesList(updatedFamilies);
    persistVaultCredentials(memberIdInput, famRegSecretKey.trim());

    setFamilyName(famRegName.trim());
    setActiveFamilyTag(newTag);
    setRegForm((prev) => ({ ...prev, family_tag: newTag }));
    setCurrentUser({
      ...currentUser,
      family_name: famRegName.trim(),
      secret_key_hash: secretHash,
      security_hint: secretHash
    });
    setFamRegName('');
    setFamRegSecretKey('');
    setFamRegSuccess(`Family "${newFamilyEntry.name}" registered! Now go to Member Registration to register members for this family.`);
  };

  const handleMemberRegistrationSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegistering(true);

    const chosenTag = regForm.family_tag || activeFamilyTag || (registeredFamilies[0]?.tag || 'default_family');

    let finalAvatarUrl = '';
    if (regAvatarFile) {
      const fileExt = regAvatarFile.name.split('.').pop();
      const fileName = `avatar-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, regAvatarFile);
      if (uploadErr) {
        setRegistering(false);
        return setRegError('Photo upload failed: ' + uploadErr.message);
      }
      const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
      finalAvatarUrl = urlData.publicUrl;
    }

    const generatedCode = generateUniqueMemberId();
    const cleanUsername = regForm.username.trim().replace(/^@/, '');
    const cleanName = regForm.full_name.trim();
    const displayWithUsername = cleanUsername ? `${cleanName} (@${cleanUsername})` : cleanName;

    const payload = {
      full_name: displayWithUsername,
      relation: `Family Member::${chosenTag}`,
      gender: 'Male',
      father_name: regForm.father_name.trim(),
      mother_name: regForm.mother_name.trim(),
      birth_date: regForm.birth_date || null,
      member_code: generatedCode,
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await supabase.from('family_members').insert([payload]);
    setRegistering(false);

    if (error) {
      return setRegError('Registration failed: ' + error.message);
    }

    await fetchData();
    setMemberIdInput(generatedCode);
    persistVaultCredentials(generatedCode, secretKeyInput);
    setCongratsData({
      name: cleanName,
      username: cleanUsername,
      memberCode: generatedCode
    });
    setRegForm({ family_tag: chosenTag, username: '', full_name: '', father_name: '', mother_name: '', birth_date: '' });
    setRegAvatarFile(null);
    setCopied(false);
  };

  const handleEnterFamilySubmit = async (e) => {
    e.preventDefault();
    setVaultError('');

    const cleanedCode = memberIdInput.trim().toUpperCase();
    const matchedMember = members.find(
      (m) => (m.member_code || '').trim().toUpperCase() === cleanedCode
    );

    if (!matchedMember) {
      return setVaultError('Member ID not found! Please register first under Member Registration.');
    }

    const memberFamTag = getMemberFamilyTag(matchedMember);
    const matchedFamObj = registeredFamilies.find((f) => f.tag === memberFamTag);

    const enteredHash = await hashText(secretKeyInput.trim());
    const expectedHash = matchedFamObj?.secretHash || currentUser.secret_key_hash || currentUser.security_hint;

    if (enteredHash !== expectedHash && secretKeyInput.trim() !== expectedHash) {
      return setVaultError('Incorrect Family Secret Key for this Member ID!');
    }

    persistVaultCredentials(cleanedCode, secretKeyInput.trim());
    setActiveFamilyTag(memberFamTag);
    setFamilyName(matchedFamObj?.name || currentUser.family_name || 'Our Beloved Family');
    setIsFamilyCreator(true);
    setLoggedInMemberId(matchedMember.id);
    setIsAuthorized(true);
    setVaultError('');
    setActiveSection('enter_family');
    setViewMode('list');
  };

  const handleUpdateFamilyName = async (newName) => {
    if (!isFamilyCreator) return;
    setFamilyName(newName);
    const updatedList = registeredFamilies.map((f) =>
      f.tag === activeFamilyTag ? { ...f, name: newName } : f
    );
    saveFamiliesList(updatedList);
    if (currentUser.id) {
      await supabase.from('app_users').update({ family_name: newName }).eq('id', currentUser.id);
    }
  };

  const handleUpdateSecretKey = async (e) => {
    e.preventDefault();
    if (!isFamilyCreator) return;
    if (newSecretKey.length !== 5) return alert('Secret key must be exactly 5 characters.');
    const newHash = await hashText(newSecretKey);
    const updatedList = registeredFamilies.map((f) =>
      f.tag === activeFamilyTag ? { ...f, secretHash: newHash } : f
    );
    saveFamiliesList(updatedList);
    persistVaultCredentials(memberIdInput, newSecretKey);
    setSecretKeyInput(newSecretKey);
    if (currentUser.id) {
      await supabase.from('app_users').update({ secret_key_hash: newHash, security_hint: newHash }).eq('id', currentUser.id);
    }
    setCurrentUser({ ...currentUser, secret_key_hash: newHash, security_hint: newHash });
    setNewSecretKey('');
    setKeySavedMsg(true);
    setTimeout(() => setKeySavedMsg(false), 2500);
  };

  const handleFollowToggle = async (member) => {
    const already = followedIds.includes(member.id);
    const nextCount = Math.max(0, (member.followers_count || 0) + (already ? -1 : 1));
    setFollowedIds(already ? followedIds.filter((id) => id !== member.id) : [...followedIds, member.id]);
    setMembers(members.map((m) => (m.id === member.id ? { ...m, followers_count: nextCount } : m)));
    await supabase.from('family_members').update({ followers_count: nextCount }).eq('id', member.id);
  };

  const handleLoveToggle = async (member) => {
    const already = lovedIds.includes(member.id);
    const nextCount = Math.max(0, (member.loves_count || 0) + (already ? -1 : 1));
    setLovedIds(already ? lovedIds.filter((id) => id !== member.id) : [...lovedIds, member.id]);
    setMembers(members.map((m) => (m.id === member.id ? { ...m, loves_count: nextCount } : m)));
    await supabase.from('family_members').update({ loves_count: nextCount }).eq('id', member.id);
  };

  const handleOpenMemberProfile = async (member) => {
    if (isGrandparentRole(member.relation) && !isFamilyCreator) return;
    const nextViews = (member.views_count || 0) + 1;
    const updatedObj = { ...member, views_count: nextViews };
    setSelectedMemberId(member.id);
    setSelectedMemberFallback(updatedObj);
    setShowPicturesPanel(true);
    setViewMode('details');
    setMembers(members.map((m) => (m.id === member.id ? updatedObj : m)));
    await supabase.from('family_members').update({ views_count: nextViews }).eq('id', member.id);
  };

  const openAddGrandparentPage = (roleTitle) => {
    if (!isFamilyCreator) return;
    setGrandparentRolePreset(roleTitle);
    setSpecialDatesList([{ date: '', description: '' }]);
    setMemberForm({
      full_name: '',
      relation: `${roleTitle}::${activeFamilyTag}`,
      gender: roleTitle === 'Grandmother' ? 'Female' : 'Male',
      father_name: '',
      mother_name: '',
      birth_date: '',
      favourite_colour: '',
      favourite_food: '',
      favourite_dress: '',
      is_public: false,
      avatar_url: ''
    });
    setAvatarFile(null);
    setEditSavedNotice('');
    setViewMode('add_grandparent');
  };

  const handleCreateGrandparent = async (e) => {
    e.preventDefault();
    if (!isFamilyCreator) return;
    setSavingMember(true);
    let finalAvatarUrl = '';

    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `gp-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, avatarFile);
      if (uploadErr) {
        setSavingMember(false);
        return alert('Photo upload failed: ' + uploadErr.message);
      }
      const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
      finalAvatarUrl = urlData.publicUrl;
    }

    const cleanedDates = specialDatesList.filter((item) => item.date.trim() || item.description.trim());
    const payload = {
      full_name: memberForm.full_name,
      relation: `${grandparentRolePreset}::${activeFamilyTag}`,
      gender: grandparentRolePreset === 'Grandmother' ? 'Female' : 'Male',
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || null,
      special_date: cleanedDates[0]?.date || null,
      special_date_description: cleanedDates.length > 0 ? `JSON_DATES:${JSON.stringify(cleanedDates)}` : null,
      favourite_colour: memberForm.favourite_colour || null,
      favourite_food: memberForm.favourite_food || null,
      favourite_dress: memberForm.favourite_dress || null,
      member_code: generateUniqueMemberId(),
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await supabase.from('family_members').insert([payload]);
    setSavingMember(false);
    if (!error) {
      setAvatarFile(null);
      await fetchData();
      setViewMode('list');
    } else {
      alert('Error adding grandparent: ' + error.message);
    }
  };

  const openEditOwnProfilePage = (member) => {
    if (!canEditMember(member)) return;
    setSelectedMemberId(member.id);
    setSelectedMemberFallback(member);
    setEditSavedNotice('');
    setSpecialDatesList(parseSpecialDatesList(member));
    setMemberForm({
      full_name: member.full_name || '',
      relation: member.relation || `Family Member::${activeFamilyTag}`,
      gender: member.gender || 'Male',
      father_name: member.father_name || '',
      mother_name: member.mother_name || '',
      birth_date: member.birth_date || '',
      favourite_colour: member.favourite_colour || '',
      favourite_food: member.favourite_food || '',
      favourite_dress: member.favourite_dress || '',
      is_public: Boolean(member.is_public),
      avatar_url: member.avatar_url || ''
    });
    setAvatarFile(null);
    setShowAddMemory(false);
    setViewMode('edit_profile');
  };

  const handleSaveOwnProfile = async (e) => {
    e.preventDefault();
    if (!selectedMember || !canEditMember(selectedMember)) return;
    setSavingMember(true);
    let finalAvatarUrl = memberForm.avatar_url;

    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `avatar-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, avatarFile);
      if (uploadErr) {
        setSavingMember(false);
        return alert('Photo upload failed: ' + uploadErr.message);
      }
      const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
      finalAvatarUrl = urlData.publicUrl;
    }

    const cleanedDates = specialDatesList.filter((item) => item.date.trim() || item.description.trim());
    const primaryDate = cleanedDates[0]?.date || null;
    const encodedDates = cleanedDates.length > 0 ? `JSON_DATES:${JSON.stringify(cleanedDates)}` : null;
    const nextPublicState = isGrandparentRole(selectedMember.relation) ? false : Boolean(memberForm.is_public);

    const payload = {
      full_name: memberForm.full_name,
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || null,
      special_date: primaryDate,
      special_date_description: encodedDates,
      favourite_colour: memberForm.favourite_colour || null,
      favourite_food: memberForm.favourite_food || null,
      favourite_dress: memberForm.favourite_dress || null,
      is_public: nextPublicState,
      avatar_url: finalAvatarUrl
    };

    const { error } = await supabase
      .from('family_members')
      .update(payload)
      .eq('id', selectedMember.id);

    setSavingMember(false);
    if (!error) {
      const updated = { ...selectedMember, ...payload };
      setSelectedMemberFallback(updated);
      setMembers(members.map((m) => (m.id === selectedMember.id ? updated : m)));
      setAvatarFile(null);
      setEditSavedNotice('Your information has been saved!');
      setTimeout(() => setEditSavedNotice(''), 2500);
    } else {
      alert('Error saving profile: ' + error.message);
    }
  };

  const handleUploadMemory = async (e, targetMemberId = null) => {
    e.preventDefault();
    if (targetMemberId && selectedMember && !canEditMember(selectedMember)) return;
    if (!mediaFile) return alert('Please select a file.');
    setUploading(true);
    const fileExt = mediaFile.name.split('.').pop();
    const fileName = `mem-${Date.now()}.${fileExt}`;
    const mediaType = mediaFile.type.startsWith('video/') ? 'video' : 'image';

    const { error: uploadError } = await supabase.storage.from('kinvault-media').upload(fileName, mediaFile);
    if (uploadError) {
      setUploading(false);
      return alert('Upload failed: ' + uploadError.message);
    }
    const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
    await supabase.from('family_memories').insert([{
      title: memoryForm.title,
      description: memoryForm.description,
      event_date: memoryForm.event_date || null,
      uploaded_by: `${currentUser.username}::${activeFamilyTag}`,
      member_id: targetMemberId || null,
      media_url: urlData.publicUrl,
      media_type: mediaType
    }]);

    setUploading(false);
    setMemoryForm({ title: '', description: '', event_date: '', uploaded_by: '' });
    setMediaFile(null);
    setShowAddMemory(false);
    fetchData();
  };

  const activeFamilyMembers = members
    .filter((m) => getMemberFamilyTag(m) === activeFamilyTag)
    .map((m) => ({ ...m, relation: getCleanRelation(m) }));

  const activeFamilyMemories = memories.filter((item) => {
    const up = item.uploaded_by || '';
    if (up.includes('::')) {
      return up.split('::')[1] === activeFamilyTag;
    }
    return activeFamilyTag === 'default_family';
  });

  const getUpcomingReminders = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const list = [];
    activeFamilyMembers.forEach((m) => {
      if (isGrandparentRole(m.relation) && !isFamilyCreator) return;
      const check = (dateStr, type) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        const next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
        if (next < today) next.setFullYear(today.getFullYear() + 1);
        const diff = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
        if (diff <= 7) list.push({ id: `${m.id}-${type}`, name: m.full_name, type, daysLeft: diff });
      };
      check(m.birth_date, 'Birthday');
      check(m.death_date, 'Death Anniversary');
    });
    return list;
  };

  const reminders = getUpcomingReminders();
  const memberPhotos = selectedMember ? memories.filter((item) => item.member_id === selectedMember.id) : [];
  const selectedMemberDates = selectedMember ? parseSpecialDatesList(selectedMember) : [];
  const selectedIsGolden = selectedMember ? isGrandparentRole(selectedMember.relation) : false;

  const renderFormChoiceBox = (label, icon, choices, fieldKey, placeholder) => {
    const currentVal = memberForm[fieldKey] || '';
    const selectedList = currentVal.split(',').map((s) => s.trim()).filter(Boolean);

    return (
      <div style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '14px' }}>
        <label style={{ fontSize: '12.5px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          {icon} {label} (Multiple Choice + Box)
        </label>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          {choices.map((choice) => {
            const active = selectedList.includes(choice);
            return (
              <button
                key={choice}
                type="button"
                onClick={() => setMemberForm({ ...memberForm, [fieldKey]: toggleChoiceValue(currentVal, choice) })}
                style={{
                  padding: '5px 10px',
                  borderRadius: '999px',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  border: active ? '1px solid #38bdf8' : '1px solid #475569',
                  backgroundColor: active ? '#0284c7' : '#1e293b',
                  color: '#ffffff'
                }}
              >
                {active ? '✓ ' : '+ '}{choice}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder={placeholder}
          value={currentVal}
          onChange={(e) => setMemberForm({ ...memberForm, [fieldKey]: e.target.value })}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#1e293b',
            border: '1px solid #38bdf8',
            color: '#ffffff',
            fontSize: '13.5px'
          }}
        />
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#0b0f19', color: '#f1f5f9', fontFamily: 'system-ui, sans-serif' }}>
      <Sidebar
        activeSection={activeSection}
        setActiveSection={(sec) => {
          setActiveSection(sec);
          setSelectedMemberId(null);
          setSelectedMemberFallback(null);
          setViewMode('list');
          setFamRegSuccess('');
          setFamRegError('');
          setRegError('');
          setVaultError('');
        }}
        isAuthorized={isAuthorized}
        onLockVault={() => {
          setIsAuthorized(false);
          setLoggedInMemberId(null);
          setIsFamilyCreator(false);
          setSelectedMemberId(null);
          setSelectedMemberFallback(null);
          setViewMode('list');
          setActiveSection('home');
        }}
        onSignOut={() => {
          setCurrentUser(null);
          setIsAuthorized(false);
          setLoggedInMemberId(null);
          setIsFamilyCreator(false);
          setSelectedMemberId(null);
          setSelectedMemberFallback(null);
          setViewMode('list');
          localStorage.removeItem(SESSION_KEY);
        }}
        username={currentUser.username}
      />

      <main style={{ flex: 1, padding: '28px 32px', maxWidth: '1100px' }}>
        {reminders.length > 0 && activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (
          <div style={{ backgroundColor: '#172554', border: '1px solid #2563eb', borderRadius: '12px', padding: '14px 18px', marginBottom: '22px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: '700', fontSize: '14px', marginBottom: '6px' }}>
              <Bell size={16} /> Upcoming Reminders (Next 7 Days)
            </div>
            {reminders.map((r) => (
              <div key={r.id} style={{ fontSize: '13px', color: '#e2e8f0' }}>
                • <strong>{r.name}</strong> — {r.type} ({r.daysLeft === 0 ? 'Today!' : `In ${r.daysLeft} day(s)`})
              </div>
            ))}
          </div>
        )}

        {isAuthorized && isFamilyCreator && showKeyModal && (
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #fbbf24', borderRadius: '12px', padding: '18px', marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <h4 style={{ margin: 0, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <KeyRound size={17} /> Change 5-Character Family Secret Key
              </h4>
              <button onClick={() => setShowKeyModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
            </div>
            <form onSubmit={handleUpdateSecretKey} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input maxLength={5} type="password" autoComplete="new-password" placeholder="New 5-char key..." value={newSecretKey} onChange={(e) => setNewSecretKey(e.target.value)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }} />
              <button type="submit" style={{ backgroundColor: '#f59e0b', color: '#0f172a', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Save</button>
              {keySavedMsg && <span style={{ color: '#34d399', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={16} /> Updated!</span>}
            </form>
          </div>
        )}

        {activeSection === 'home' && viewMode === 'list' && (
          <div>
            <PublicFeed
              members={members}
              onFollowToggle={handleFollowToggle}
              onLoveToggle={handleLoveToggle}
              followedIds={followedIds}
              lovedIds={lovedIds}
              onSelectPublicMember={(m) => handleOpenMemberProfile(m)}
            />
            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'family_registration' && viewMode === 'list' && (
          <div style={{ maxWidth: '540px', margin: '0 auto' }}>
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #fbbf24', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#fbbf24' }}>Family Registration</h2>
              <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
                Register a new family with its own <strong>Family Name</strong> and 5-character <strong>Family Secret Key</strong>.
              </p>

              {famRegError && (
                <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
                  {famRegError}
                </div>
              )}

              {famRegSuccess && (
                <div style={{ backgroundColor: '#064e3b', border: '1px solid #10b981', color: '#6ee7b7', padding: '12px 14px', borderRadius: '8px', fontSize: '13.5px', fontWeight: '600', marginBottom: '14px' }}>
                  {famRegSuccess}
                </div>
              )}

              <form id="family-registration-form" name="family_registration" method="post" action="#" onSubmit={handleFamilyRegistrationSubmit} style={{ display: 'grid', gap: '14px' }}>
                <div>
                  <label htmlFor="fv-fam-name" style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Name *</label>
                  <input
                    id="fv-fam-name"
                    name="family_name"
                    autoComplete="organization"
                    required
                    placeholder="e.g., Hazibari"
                    value={famRegName}
                    onChange={(e) => setFamRegName(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
                  />
                </div>

                <div>
                  <label htmlFor="fv-fam-secret-key" style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>Family Secret Key (5 characters) *</label>
                  <input
                    id="fv-fam-secret-key"
                    name="family_secret_key"
                    type="password"
                    autoComplete="new-password"
                    maxLength={5}
                    required
                    placeholder="Enter 5-character secret key"
                    value={famRegSecretKey}
                    onChange={(e) => setFamRegSecretKey(e.target.value)}
                    style={{ width: '100%', boxSizing: 'border-box', padding: '11px 14px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '5px' }}
                  />
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: '#fbbf24', color: '#291d06', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer', marginTop: '4px' }}
                >
                  Register Family
                </button>
              </form>
            </div>

            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'member_registration' && viewMode === 'list' && (
          <div style={{ maxWidth: '620px', margin: '0 auto' }}>
            {congratsData ? (
              <div style={{
                background: 'linear-gradient(145deg, #064e3b 0%, #0f172a 100%)',
                border: '2px solid #10b981',
                borderRadius: '18px',
                padding: '32px 26px',
                textAlign: 'center'
              }}>
                <CheckCircle2 size={44} color="#34d399" style={{ marginBottom: '12px' }} />
                <h2 style={{ margin: '0 0 8px 0', fontSize: '25px', fontWeight: '800', color: '#ecfdf5' }}>
                  Congratulations, {congratsData.name}!
                </h2>
                <p style={{ margin: '0 auto 18px auto', maxWidth: '440px', fontSize: '14px', color: '#d1fae5' }}>
                  Your member registration is complete! Save your personal <strong>Member ID</strong> below:
                </p>

                <div style={{
                  backgroundColor: '#022c22',
                  border: '1px dashed #fbbf24',
                  borderRadius: '12px',
                  padding: '16px',
                  maxWidth: '340px',
                  margin: '0 auto 20px auto',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px'
                }}>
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
                  onClick={() => { setCongratsData(null); setActiveSection('enter_family'); }}
                  style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '11px 22px', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' }}
                >
                  Go to Enter Your Family
                </button>
              </div>
            ) : (
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #10b981', borderRadius: '16px', padding: '28px' }}>
                <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#34d399' }}>Member Registration</h2>
                <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
                  Select your registered <strong>Family</strong> and enter your details to generate your personal <strong>Member ID</strong>.
                </p>

                {regError && (
                  <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
                    {regError}
                  </div>
                )}

                <form id="member-registration-form" name="member_registration" method="post" action="#" onSubmit={handleMemberRegistrationSubmit} style={{ display: 'grid', gap: '14px' }}>
                  {registeredFamilies.length > 0 && (
                    <div>
                      <label htmlFor="fv-reg-family" style={{ fontSize: '12.5px', color: '#fbbf24', fontWeight: '700' }}>Select Registered Family *</label>
                      <select
                        id="fv-reg-family"
                        name="family_tag"
                        required
                        value={regForm.family_tag || activeFamilyTag || registeredFamilies[0]?.tag}
                        onChange={(e) => setRegForm({ ...regForm, family_tag: e.target.value })}
                        style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #fbbf24', color: '#fff', marginTop: '4px' }}
                      >
                        {registeredFamilies.map((f) => (
                          <option key={f.tag} value={f.tag}>
                            {f.name}
                          </option>
                        ))}
                      </select>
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

            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'enter_family' && !isAuthorized && viewMode === 'list' && (
          <div style={{ maxWidth: '520px', margin: '0 auto' }}>
            <div style={{ backgroundColor: '#1e293b', border: '1px solid #38bdf8', borderRadius: '16px', padding: '28px' }}>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', color: '#38bdf8' }}>Enter Your Family</h2>
              <p style={{ margin: '0 0 18px 0', fontSize: '13.5px', color: '#cbd5e1' }}>
                Enter your <strong>Member ID</strong> and <strong>Family Secret Key</strong> to open your family details.
              </p>

              {vaultError && (
                <div style={{ backgroundColor: '#450a0a', border: '1px solid #ef4444', color: '#fca5a5', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '14px' }}>
                  {vaultError}
                </div>
              )}

              <form id="enter-family-vault-form" name="enter_family" method="post" action="#" onSubmit={handleEnterFamilySubmit} style={{ display: 'grid', gap: '14px' }}>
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

            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (
          <PrivateVaultView
            familyName={familyName}
            onUpdateFamilyName={handleUpdateFamilyName}
            isFamilyCreator={isFamilyCreator}
            loggedInMemberId={loggedInMemberId}
            members={activeFamilyMembers}
            memories={activeFamilyMemories}
            onSelectMember={(m) => handleOpenMemberProfile(m)}
            onOpenAddGrandparent={openAddGrandparentPage}
            onOpenEditOwnProfile={openEditOwnProfilePage}
            showAddMemory={showAddMemory}
            setShowAddMemory={setShowAddMemory}
            memoryForm={memoryForm}
            setMemoryForm={setMemoryForm}
            setMediaFile={setMediaFile}
            handleUploadMemory={handleUploadMemory}
            uploading={uploading}
            onOpenKeyModal={() => setShowKeyModal(!showKeyModal)}
            onBackToGate={() => {
              setIsAuthorized(false);
              setLoggedInMemberId(null);
              setIsFamilyCreator(false);
              setSelectedMemberId(null);
              setSelectedMemberFallback(null);
              setViewMode('list');
            }}
          />
        )}

        {isAuthorized && isFamilyCreator && viewMode === 'add_grandparent' && (
          <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            <div style={{ background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)', border: '2px solid #fbbf24', borderRadius: '16px', padding: '26px' }}>
              <h2 style={{ margin: '0 0 16px 0', fontSize: '22px', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Crown size={22} /> Add {grandparentRolePreset} Profile
              </h2>

              <form onSubmit={handleCreateGrandparent} style={{ display: 'grid', gap: '14px' }}>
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

            <BottomBackBar onClick={() => setViewMode('list')} />
          </div>
        )}

        {viewMode === 'details' && selectedMember && (
          <div>
            <div style={{
              background: selectedIsGolden ? 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)' : '#1e293b',
              border: selectedIsGolden ? '2px solid #fbbf24' : '1px solid #334155',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '22px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '18px' }}>
                <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
                  {selectedMember.avatar_url ? (
                    <img src={selectedMember.avatar_url} alt={selectedMember.full_name} style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover', border: selectedIsGolden ? '3px solid #fbbf24' : '3px solid #38bdf8' }} />
                  ) : (
                    <div style={{ width: '84px', height: '84px', borderRadius: '50%', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={36} color="#64748b" /></div>
                  )}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <h2 style={{ margin: 0, fontSize: '24px', color: selectedIsGolden ? '#fde68a' : '#f8fafc' }}>{selectedMember.full_name}</h2>
                      {isAuthorized && canEditMember(selectedMember) && (
                        <button
                          type="button"
                          onClick={() => openEditOwnProfilePage(selectedMember)}
                          title="Edit Profile"
                          style={{
                            backgroundColor: selectedIsGolden ? '#fbbf24' : '#10b981',
                            color: selectedIsGolden ? '#291d06' : '#064e3b',
                            border: 'none',
                            padding: '6px 9px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: '700',
                            fontSize: '12px'
                          }}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: '13.5px', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <div><strong>Father&apos;s Name:</strong> {selectedMember.father_name || 'Not added'}</div>
                      <div><strong>Mother&apos;s Name:</strong> {selectedMember.mother_name || 'Not added'}</div>
                      <div><strong>Date of Birth:</strong> {selectedMember.birth_date || 'Not added'}</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowPicturesPanel(!showPicturesPanel)}
                  style={{ backgroundColor: '#0c4a6e', color: '#e0f2fe', border: '1px solid #38bdf8', padding: '10px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <ImageIcon size={16} /> Pictures ({memberPhotos.length})
                </button>
              </div>
            </div>

            <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '24px', marginBottom: '24px', display: 'grid', gap: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#38bdf8' }}>
                Special Dates &amp; Favourites of {selectedMember.full_name}
              </h3>

              <div style={{ display: 'grid', gap: '12px' }}>
                {selectedMemberDates.map((item, idx) => (
                  <div key={idx} style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '14px', display: 'grid', gap: '6px' }}>
                    <div style={{ fontSize: '13.5px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Sparkles size={15} /> Special Date {selectedMemberDates.length > 1 ? `#${idx + 1}` : ''}:{' '}
                      <span style={{ color: '#f8fafc' }}>{item.date || 'Not added yet'}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <FileText size={13} /> Description:
                    </div>
                    <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px', color: '#e2e8f0', lineHeight: '1.6' }}>
                      {item.description || 'No description added yet.'}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
                <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
                  <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <Palette size={14} /> Favourite Colour
                  </div>
                  <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
                    {selectedMember.favourite_colour || 'Not added yet'}
                  </div>
                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
                  <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <Utensils size={14} /> Favourite Food
                  </div>
                  <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
                    {selectedMember.favourite_food || 'Not added yet'}
                  </div>
                </div>

                <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
                  <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                    <Shirt size={14} /> Favourite Dress
                  </div>
                  <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
                    {selectedMember.favourite_dress || 'Not added yet'}
                  </div>
                </div>
              </div>
            </div>

            {showPicturesPanel && (
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '24px' }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ImageIcon size={18} color="#38bdf8" /> {selectedMember.full_name}&apos;s Pictures ({memberPhotos.length})
                </h3>

                {memberPhotos.length === 0 ? (
                  <div style={{ backgroundColor: '#0f172a', padding: '24px', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
                    No pictures uploaded for {selectedMember.full_name} yet.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
                    {memberPhotos.map((p) => (
                      <div key={p.id} style={{ backgroundColor: '#0f172a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155' }}>
                        {p.media_type === 'video' ? (
                          <video src={p.media_url} controls style={{ width: '100%', height: '190px', objectFit: 'cover', backgroundColor: '#000' }} />
                        ) : (
                          <img src={p.media_url} alt={p.title} style={{ width: '100%', height: '190px', objectFit: 'cover' }} />
                        )}
                        <div style={{ padding: '10px', fontSize: '14px', fontWeight: '600' }}>{p.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <BottomBackBar onClick={() => { setSelectedMemberId(null); setSelectedMemberFallback(null); setViewMode('list'); }} />
          </div>
        )}

        {isAuthorized && viewMode === 'edit_profile' && selectedMember && canEditMember(selectedMember) && (
          <div style={{ maxWidth: '760px', margin: '0 auto' }}>
            <div style={{ display: 'grid', gap: '24px' }}>
              <div style={{ backgroundColor: '#1e293b', border: selectedIsGolden ? '2px solid #fbbf24' : '1px solid #10b981', borderRadius: '16px', padding: '26px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
                  <div>
                    <div style={{ fontSize: '12px', color: selectedIsGolden ? '#fbbf24' : '#34d399', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                      <ShieldCheck size={15} /> Verified Access
                    </div>
                    <h2 style={{ margin: 0, fontSize: '22px', color: '#f8fafc' }}>Edit Profile — {selectedMember.full_name}</h2>
                  </div>

                  {editSavedNotice && (
                    <span style={{ color: '#34d399', fontSize: '13.5px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={16} /> {editSavedNotice}
                    </span>
                  )}
                </div>

                <form onSubmit={handleSaveOwnProfile} style={{ display: 'grid', gap: '16px' }}>
                  {!selectedIsGolden && (
                    <div style={{ backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '12px', padding: '14px' }}>
                      <div style={{ fontSize: '12.5px', color: '#38bdf8', fontWeight: '700', marginBottom: '8px' }}>
                        Profile Visibility (Public / Private)
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <button
                          type="button"
                          onClick={() => setMemberForm({ ...memberForm, is_public: false })}
                          style={{
                            padding: '10px',
                            borderRadius: '8px',
                            border: !memberForm.is_public ? '2px solid #fbbf24' : '1px solid #334155',
                            backgroundColor: !memberForm.is_public ? '#291d06' : '#1e293b',
                            color: !memberForm.is_public ? '#fde68a' : '#94a3b8',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Lock size={15} /> Private (Family Only)
                        </button>

                        <button
                          type="button"
                          onClick={() => setMemberForm({ ...memberForm, is_public: true })}
                          style={{
                            padding: '10px',
                            borderRadius: '8px',
                            border: memberForm.is_public ? '2px solid #10b981' : '1px solid #334155',
                            backgroundColor: memberForm.is_public ? '#064e3b' : '#1e293b',
                            color: memberForm.is_public ? '#6ee7b7' : '#94a3b8',
                            fontWeight: '700',
                            fontSize: '13px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          <Globe size={15} /> Public (Everyone)
                        </button>
                      </div>
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: '#0f172a', padding: '12px', borderRadius: '10px' }}>
                    {avatarFile ? (
                      <img src={URL.createObjectURL(avatarFile)} alt="Preview" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : memberForm.avatar_url ? (
                      <img src={memberForm.avatar_url} alt="Avatar" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={24} color="#64748b" /></div>
                    )}
                    <div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '4px' }}>Update Profile Picture:</div>
                      <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} style={{ fontSize: '12px', color: '#cbd5e1' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Full Name:</label>
                      <input required value={memberForm.full_name} onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Date of Birth:</label>
                      <input type="date" value={memberForm.birth_date} onChange={(e) => setMemberForm({ ...memberForm, birth_date: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Father&apos;s Name:</label>
                      <input value={memberForm.father_name} onChange={(e) => setMemberForm({ ...memberForm, father_name: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '12px', color: '#94a3b8' }}>Mother&apos;s Name:</label>
                      <input value={memberForm.mother_name} onChange={(e) => setMemberForm({ ...memberForm, mother_name: e.target.value })} style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff', marginTop: '4px' }} />
                    </div>
                  </div>

                  <div style={{ backgroundColor: '#0f172a', border: '1px solid #38bdf8', borderRadius: '12px', padding: '16px', display: 'grid', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <label style={{ fontSize: '13.5px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Sparkles size={16} /> Special Dates &amp; Descriptions
                      </label>
                      <button
                        type="button"
                        onClick={() => setSpecialDatesList([...specialDatesList, { date: '', description: '' }])}
                        style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <Plus size={14} /> Add Another Special Date
                      </button>
                    </div>

                    {specialDatesList.map((entry, index) => (
                      <div key={index} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '10px', padding: '12px', display: 'grid', gap: '8px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '12px', color: '#fbbf24', fontWeight: '700' }}>Special Date #{index + 1}</span>
                          {specialDatesList.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setSpecialDatesList(specialDatesList.filter((_, i) => i !== index))}
                              style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11.5px' }}
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          placeholder="Enter special date (e.g., 29 September 2023)"
                          value={entry.date}
                          onChange={(e) => {
                            const updated = [...specialDatesList];
                            updated[index].date = e.target.value;
                            setSpecialDatesList(updated);
                          }}
                          style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #475569', color: '#fff', fontSize: '13px' }}
                        />
                        <textarea
                          rows={2}
                          placeholder="Write description about this special date..."
                          value={entry.description}
                          onChange={(e) => {
                            const updated = [...specialDatesList];
                            updated[index].description = e.target.value;
                            setSpecialDatesList(updated);
                          }}
                          style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #475569', color: '#fff', fontSize: '13px' }}
                        />
                      </div>
                    ))}
                  </div>

                  {renderFormChoiceBox('Favourite Colour', <Palette size={14} />, COLOUR_CHOICES, 'favourite_colour', 'Selected or type favourite colour(s)...')}
                  {renderFormChoiceBox('Favourite Food', <Utensils size={14} />, FOOD_CHOICES, 'favourite_food', 'Selected or type favourite food(s)...')}
                  {renderFormChoiceBox('Favourite Dress', <Shirt size={14} />, DRESS_CHOICES, 'favourite_dress', 'Selected or type favourite dress(es)...')}

                  <button disabled={savingMember} type="submit" style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '13px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <Save size={18} /> {savingMember ? 'Saving...' : 'Save'}
                  </button>
                </form>
              </div>

              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h3 style={{ margin: 0, fontSize: '17px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ImageIcon size={18} color="#38bdf8" /> Pictures ({memberPhotos.length})
                  </h3>
                  <button type="button" onClick={() => setShowAddMemory(!showAddMemory)} style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Plus size={16} /> Add Picture
                  </button>
                </div>

                {showAddMemory && (
                  <form onSubmit={(e) => handleUploadMemory(e, selectedMember.id)} style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '12px', marginBottom: '16px', display: 'grid', gap: '10px', border: '1px solid #334155' }}>
                    <input required placeholder="Picture Caption / Title" value={memoryForm.title} onChange={(e) => setMemoryForm({ ...memoryForm, title: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff' }} />
                    <input type="file" accept="image/*,video/*" required onChange={(e) => setMediaFile(e.target.files[0])} style={{ color: '#cbd5e1' }} />
                    <button disabled={uploading} type="submit" style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                      {uploading ? 'Uploading...' : 'Upload Picture'}
                    </button>
                  </form>
                )}

                {memberPhotos.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
                    {memberPhotos.map((p) => (
                      <div key={p.id} style={{ backgroundColor: '#0f172a', borderRadius: '10px', overflow: 'hidden', border: '1px solid #334155' }}>
                        <img src={p.media_url} alt={p.title} style={{ width: '100%', height: '130px', objectFit: 'cover' }} />
                        <div style={{ padding: '8px', fontSize: '12.5px', fontWeight: '600' }}>{p.title}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <BottomBackBar onClick={() => setViewMode('list')} />
          </div>
        )}

        {activeSection === 'about' && (
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '28px', lineHeight: '1.7' }}>
            <h2 style={{ marginTop: 0, color: '#38bdf8' }}>About Family Vault</h2>
            <p><strong>Family Vault</strong> (&quot;Keep your family in your heart&quot;) preserves family details, special dates, favourites, and pictures with personal Member ID protection.</p>
            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'privacy' && (
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '28px', lineHeight: '1.7' }}>
            <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Privacy Policy &amp; Terms of Condition</h2>
            <ul>
              <li><strong>Dual Verification:</strong> Entering your family requires both the Family Secret Key and your personal Member ID.</li>
              <li><strong>Owner-Only Editing:</strong> Only the logged-in Member ID owner gets the edit icon beside their name to update their own profile, and only the family registrar can manage Grandfather &amp; Grandmother.</li>
            </ul>
            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}

        {activeSection === 'concern' && (
          <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '28px', lineHeight: '1.7' }}>
            <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Our Family Concern &amp; Safety Promise</h2>
            <p>Each member controls only their own personal profile using their unique Member ID.</p>
            <BottomBackBar onClick={() => setActiveSection('home')} />
          </div>
        )}
      </main>
    </div>
  );
}