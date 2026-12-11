const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSaveOwnProfile = async (e) => {
    e.preventDefault();
    if (!selectedMember || !canEditMember(selectedMember)) return;
    setSavingMember(true);
    let finalAvatarUrl = memberForm.avatar_url || selectedMember.avatar_url || '';

    if (avatarFile) {
      try {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `avatar-${selectedMember.id}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, avatarFile, {
          cacheControl: '0',
          upsert: true
        });
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
          finalAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
        } else {
          finalAvatarUrl = await fileToDataUrl(avatarFile);
        }
      } catch {
        finalAvatarUrl = await fileToDataUrl(avatarFile);
      }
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

    const { data: updatedRows, error } = await supabase
      .from('family_members')
      .update(payload)
      .eq('id', selectedMember.id)
      .select();

    setSavingMember(false);

    const mergedRecord = {
      ...selectedMember,
      ...(updatedRows?.[0] || {}),
      ...payload,
      avatar_url: finalAvatarUrl
    };

    setMemberForm((prev) => ({ ...prev, ...payload, avatar_url: finalAvatarUrl }));
    setSelectedMemberFallback(mergedRecord);
    setMembers((prev) => prev.map((m) => (m.id === selectedMember.id ? mergedRecord : m)));
    setAvatarFile(null);
    setEditSavedNotice(error ? `Saved locally (DB note: ${error.message})` : 'Successfully updated!');
  };