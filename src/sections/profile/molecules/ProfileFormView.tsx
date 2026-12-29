"use client";

import { AtSign, Mail, Phone, Shield, User } from "lucide-react";
import { type SubmitEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { Button } from "@/shared-ui/components/Button";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import TextField from "@/shared-ui/components/TextField";

interface AccountProfileDraftValues {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
}

export interface ProfileFormViewProps {
  readonly profile: ProfileResponseDTO;
  readonly saving: boolean;
  readonly onSubmit: (payload: UpdateProfileRequestDTO) => Promise<boolean> | Promise<void>;
  readonly onCancel?: () => void;
}

export function ProfileFormView({ profile, saving, onSubmit, onCancel }: ProfileFormViewProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone ?? "");

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone ?? "");
  }, [profile]);

  const initialDraftValues = useMemo<AccountProfileDraftValues>(
    () => ({
      name: profile.name,
      email: profile.email,
      phone: profile.phone ?? "",
    }),
    [profile],
  );

  const draftValues = useMemo<AccountProfileDraftValues>(
    () => ({ name, email, phone }),
    [name, email, phone],
  );

  const handleRestoreDraft = useCallback((restored: AccountProfileDraftValues) => {
    setName(restored.name);
    setEmail(restored.email);
    setPhone(restored.phone);
  }, []);

  const draft = useFormDraft({
    formKey: "account-profile",
    userId: profile.id,
    values: draftValues,
    initialValues: initialDraftValues,
    serverUpdatedAt: profile.updatedAt,
    onRestore: handleRestoreDraft,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const ok = await onSubmit({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim() ? phone.trim() : null,
    });
    if (ok !== false) {
      await draft.clearDraft();
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
    >
      <DraftStatusBar
        status={draft.status}
        lastSavedAt={draft.lastSavedAt}
        isOffline={draft.isOffline}
        pendingDraft={draft.pendingDraft}
        onRestore={draft.restoreDraft}
        onDiscard={draft.discardDraft}
      />
      <div className="border-b border-slate-100 pb-3.5">
        <h3 className="text-base font-semibold text-slate-900">Perbarui Profil</h3>
        <p className="mt-0.5 text-xs text-slate-500">
          Nama, email, dan nomor telepon dapat diperbarui; username dan role bersifat read-only.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id="edit-profile-name"
          label="Nama Lengkap"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          leftIcon={User}
          minLengthValue={2}
          maxLengthValue={150}
          showCounter
          placeholder="Masukkan nama lengkap"
        />

        <TextField
          id="edit-profile-email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          leftIcon={Mail}
          maxLengthValue={255}
          placeholder="nama@domain.com"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <TextField
          id="edit-profile-phone"
          label="Nomor Telepon"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leftIcon={Phone}
          maxLengthValue={32}
          placeholder="08xxxxxxxxxx"
          helperText="Opsional"
        />

        <TextField
          label="Username"
          type="text"
          value={profile.username ?? "-"}
          readOnly
          disabled
          aria-readonly="true"
          leftIcon={AtSign}
          helperText="Username bersifat read-only."
        />

        <TextField
          label="Role Akun"
          type="text"
          value={profile.role}
          readOnly
          disabled
          aria-readonly="true"
          leftIcon={Shield}
          helperText="Role akun bersifat read-only."
        />
      </div>

      <div className="flex items-center justify-end gap-2.5 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
            Batal
          </Button>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}
