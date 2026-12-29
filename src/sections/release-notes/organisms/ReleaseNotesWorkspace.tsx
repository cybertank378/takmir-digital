"use client";

import { Pencil, Plus, Sparkles, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { APP_VERSION } from "@/libs/appVersion";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";
import { useReleaseNotesApi } from "@/modules/release-notes/presentation/hooks/useReleaseNotesApi";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { Modal } from "@/shared-ui/components/Modal";
import Switch from "@/shared-ui/components/Switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";
import TextField from "@/shared-ui/components/TextField";

interface HighlightDraftItem {
  readonly key: string;
  readonly text: string;
}

interface ReleaseNoteFormState {
  readonly version: string;
  readonly title: string;
  readonly highlights: readonly HighlightDraftItem[];
  readonly isActive: boolean;
}

function makeHighlightItem(text: string, seed: number): HighlightDraftItem {
  return { key: `hl-${Date.now()}-${seed}`, text };
}

const EMPTY_FORM: ReleaseNoteFormState = {
  version: APP_VERSION,
  title: "Pembaruan Aplikasi TakmirDigital",
  highlights: [{ key: "hl-initial-0", text: "" }],
  isActive: true,
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ReleaseNotesWorkspace() {
  const api = useReleaseNotesApi();
  const [items, setItems] = useState<readonly ReleaseNoteDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ readonly ok: boolean; readonly text: string } | null>(
    null,
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ReleaseNoteDTO | null>(null);
  const [form, setForm] = useState<ReleaseNoteFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingItem, setDeletingItem] = useState<ReleaseNoteDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await api.listReleaseNotes();
    if (res.ok) {
      setItems(res.data);
    } else {
      setError(res.message);
    }
    setLoading(false);
  }, [api]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (item: ReleaseNoteDTO) => {
    setEditingItem(item);
    setForm({
      version: item.version,
      title: item.title,
      highlights:
        item.highlights.length > 0
          ? item.highlights.map((text, idx) => makeHighlightItem(text, idx))
          : [makeHighlightItem("", 0)],
      isActive: item.isActive,
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleHighlightChange = (key: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h) => (h.key === key ? { ...h, text: value } : h)),
    }));
  };

  const handleAddHighlight = () => {
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, makeHighlightItem("", prev.highlights.length)],
    }));
  };

  const handleRemoveHighlight = (key: string) => {
    setForm((prev) => {
      if (prev.highlights.length <= 1) return prev;
      return {
        ...prev,
        highlights: prev.highlights.filter((h) => h.key !== key),
      };
    });
  };

  const handleSubmitForm = async () => {
    setFormError(null);
    const cleanedHighlights = form.highlights.map((h) => h.text.trim()).filter(Boolean);
    if (!form.version.trim()) {
      setFormError("Versi aplikasi wajib diisi.");
      return;
    }
    if (form.title.trim().length < 3) {
      setFormError("Judul pembaruan minimal 3 karakter.");
      return;
    }
    if (cleanedHighlights.length === 0) {
      setFormError("Minimal 1 poin pembaruan wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        version: form.version.trim(),
        title: form.title.trim(),
        highlights: cleanedHighlights,
        isActive: form.isActive,
      };
      const res = editingItem
        ? await api.updateReleaseNote(editingItem.id, payload)
        : await api.createReleaseNote(payload);

      if (!res.ok) {
        setFormError(res.message);
        return;
      }

      setFormOpen(false);
      setFeedback({
        ok: true,
        text: editingItem
          ? `Catatan rilis v${res.data.version} berhasil diperbarui.`
          : `Catatan rilis v${res.data.version} berhasil ditambahkan.`,
      });
      await loadData();
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const res = await api.deleteReleaseNote(deletingItem.id);
      if (res.ok) {
        setFeedback({
          ok: true,
          text: `Catatan rilis v${deletingItem.version} telah dihapus.`,
        });
        setDeletingItem(null);
        await loadData();
      } else {
        setFeedback({ ok: false, text: res.message });
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
                Catatan Rilis &amp; Update Aplikasi
              </h1>
              <Badge variant="info">Aplikasi v{APP_VERSION}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-[#64748b]">
              Kelola informasi pembaruan yang ditampilkan pada popup dashboard Admin LTMNU dan
              Pengurus Masjid.
            </p>
          </div>
        </div>

        <Button type="button" leftIcon={Plus} onClick={openCreateModal}>
          Tambah Catatan Rilis
        </Button>
      </div>

      {feedback ? (
        <div
          role="alert"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      <Card title="Daftar Catatan Rilis">
        {loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Memuat catatan rilis...</p>
        ) : items.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada catatan rilis di database. Tambahkan catatan rilis pertama Anda.
          </p>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <TableHeaderCell>Versi</TableHeaderCell>
                <TableHeaderCell>Judul &amp; Poin Update</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell>Dipublikasikan</TableHeaderCell>
                <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono font-semibold text-emerald-800">
                    v{item.version}
                  </TableCell>
                  <TableCell>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                      {item.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? "active" : "neutral"}>
                      {item.isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">
                    {formatDate(item.publishedAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        color="secondary"
                        leftIcon={Pencil}
                        onClick={() => openEditModal(item)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        color="error"
                        leftIcon={Trash2}
                        onClick={() => setDeletingItem(item)}
                      >
                        Hapus
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={() => void handleSubmitForm()}
        title={editingItem ? `Edit Catatan Rilis v${editingItem.version}` : "Tambah Catatan Rilis"}
        submitText={editingItem ? "Simpan Perubahan" : "Terbitkan Rilis"}
        cancelText="Batal"
        submitLoading={isSaving}
        size="lg"
      >
        <div className="space-y-4">
          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Versi Aplikasi"
              required
              placeholder="2.0.0"
              value={form.version}
              onChange={(e) => setForm((prev) => ({ ...prev, version: e.target.value }))}
            />
            <TextField
              label="Judul Pembaruan"
              required
              placeholder="Pembaruan Aplikasi TakmirDigital"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-900">
                Poin Perbaikan / Fitur Terbaru <span className="text-red-600">*</span>
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                color="secondary"
                leftIcon={Plus}
                onClick={handleAddHighlight}
              >
                Tambah Poin
              </Button>
            </div>

            <div className="space-y-2">
              {form.highlights.map((item, idx) => (
                <div key={item.key} className="flex items-center gap-2">
                  <div className="flex-1">
                    <TextField
                      aria-label={`Poin pembaruan ${idx + 1}`}
                      placeholder={`Poin pembaruan #${idx + 1}`}
                      value={item.text}
                      onChange={(e) => handleHighlightChange(item.key, e.target.value)}
                    />
                  </div>
                  {form.highlights.length > 1 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      color="error"
                      onClick={() => handleRemoveHighlight(item.key)}
                      aria-label={`Hapus poin ${idx + 1}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
            <Switch
              label="Aktifkan catatan rilis ini (tampil di popup dashboard)"
              checked={form.isActive}
              onChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onSubmit={() => void handleConfirmDelete()}
        title="Hapus Catatan Rilis"
        submitText="Ya, Hapus"
        cancelText="Batal"
        submitColor="error"
        submitLoading={isDeleting}
        size="sm"
      >
        <p className="text-sm text-slate-600">
          Apakah Anda yakin ingin menghapus catatan rilis{" "}
          <strong className="text-slate-900">v{deletingItem?.version}</strong>? Tindakan ini tidak
          dapat dibatalkan.
        </p>
      </Modal>
    </div>
  );
}
