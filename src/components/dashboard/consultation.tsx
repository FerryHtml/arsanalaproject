"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, CalendarDays, MessageCircle, Plus, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Consultation } from "@/lib/types";
import { api } from "@/lib/client-api";
import { dateLabel } from "@/lib/utils";
import styles from "./consultation.module.css";

type ChatMessage = { id: string; senderRole: "ADMIN" | "CUSTOMER"; content: string; createdAt: string };

function messagesFor(item: Consultation): ChatMessage[] {
  const first: ChatMessage = { id: "first", senderRole: "CUSTOMER", content: item.message, createdAt: item.createdAt };
  const oldReply: ChatMessage[] = item.reply ? [{ id: "old-reply", senderRole: "ADMIN", content: item.reply, createdAt: item.createdAt }] : [];
  return [first, ...oldReply, ...item.messages];
}

export function Consultations({ items: initial, admin = false }: { items: Consultation[]; whatsapp: string; admin?: boolean }) {
  const [items, setItems] = useState(initial);
  const [selectedId, setSelectedId] = useState<string | null>(initial[0]?.id ?? null);
  const [showChat, setShowChat] = useState(!admin);
  const [creating, setCreating] = useState(!admin && initial.length === 0);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedule, setSchedule] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const selected = items.find(item => item.id === selectedId);
  const messages = selected ? messagesFor(selected) : [];
  const lastMessage = messages[messages.length - 1];

  useEffect(() => { setItems(initial); }, [initial]);
  useEffect(() => {
    const timer = setInterval(async () => {
      if (document.visibilityState !== "visible") return;
      try { setItems(await api<Consultation[]>("/api/data/consultations")); } catch { /* Keep the current messages visible. */ }
    }, 10000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [selectedId, lastMessage?.id, creating]);

  async function reload() {
    const next = await api<Consultation[]>("/api/data/consultations");
    setItems(next);
    return next;
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy(true);
    try {
      if (creating) {
        if (content.length < 5) { toast.error("Pesan pertama minimal 5 karakter."); return; }
        const created = await api<Consultation>("/api/data/consultations", "POST", { subject: "Konsultasi pernikahan", message: content });
        setDraft(""); setCreating(false); setSelectedId(created.id); setShowChat(true);
      } else if (selected) {
        await api("/api/data/consultation-messages", "POST", { consultationId: selected.id, content });
        setDraft("");
      }
      await reload();
    } catch (error) { toast.error((error as Error).message); } finally { setBusy(false); }
  }

  async function update(item: Consultation, status: string, scheduledAt: string | null = item.scheduledAt) {
    setBusy(true);
    try {
      await api(`/api/data/consultations?id=${item.id}`, "PATCH", { reply: item.reply, status, scheduledAt });
      await reload(); setScheduleOpen(false);
      toast.success("Konsultasi diperbarui.");
    } catch (error) { toast.error((error as Error).message); } finally { setBusy(false); }
  }

  function openChat(item: Consultation) {
    setSelectedId(item.id); setCreating(false); setShowChat(true); setScheduleOpen(false); setDraft("");
  }
  function newChat() {
    setCreating(true); setSelectedId(null); setShowChat(true); setScheduleOpen(false); setDraft("");
  }

  return <>
    <div className="dashboard-heading"><div><h2>{admin ? "Konsultasi Pelanggan" : "Chat Konsultasi"}</h2><p>{admin ? "Percakapan dengan pelanggan Arsanala." : "Cerita dan pertanyaan Anda, langsung kepada tim Arsanala."}</p></div></div>
    <div className={`${styles.layout} ${showChat ? styles.showChat : ""}`}>
      <aside className={styles.sidebar} aria-label="Daftar percakapan">
        <div className={styles.listHeader}><div><h3>Pesan</h3><p>{items.length} percakapan</p></div>{!admin && <button type="button" onClick={newChat} className={styles.newButton} aria-label="Mulai percakapan baru"><Plus size={19} /></button>}</div>
        <div className={styles.list}>
          {items.map(item => {
            const thread = messagesFor(item);
            const latest = thread[thread.length - 1];
            return <button type="button" key={item.id} onClick={() => openChat(item)} className={`${styles.conversation} ${selectedId === item.id && !creating ? styles.active : ""}`} aria-current={selectedId === item.id && !creating ? "true" : undefined}>
              <span className={styles.avatar}>{admin ? (item.user?.name || "P").slice(0, 1).toUpperCase() : "A"}</span>
              <span className={styles.listText}><strong>{admin ? item.user?.name || "Pelanggan" : "Tim Arsanala"}</strong><span>{item.subject}</span><small>{latest.content}</small></span>
              <span className={styles.listMeta}>{dateLabel(latest.createdAt)}{item.status === "OPEN" && admin && <i aria-label="Menunggu balasan" />}</span>
            </button>;
          })}
          {!items.length && <p className={styles.listEmpty}>Belum ada percakapan.</p>}
        </div>
      </aside>
      <section className={styles.chat} aria-label="Percakapan">
        {selected || creating ? <>
          <header className={styles.chatHeader}>
            <button type="button" className={styles.back} onClick={() => setShowChat(false)} aria-label="Kembali ke daftar percakapan"><ArrowLeft size={20} /></button>
            <span className={styles.avatar}>{admin ? (selected?.user?.name || "P").slice(0, 1).toUpperCase() : "A"}</span>
            <div className={styles.headerText}><h3>{admin ? selected?.user?.name || "Pelanggan" : "Tim Arsanala"}</h3><p>{creating ? "Percakapan baru" : selected?.status === "CLOSED" ? "Konsultasi ditutup" : selected?.subject}</p></div>
            {admin && selected && <button className={styles.scheduleButton} type="button" onClick={() => { setSchedule(selected.scheduledAt ? new Date(selected.scheduledAt).toLocaleString("sv-SE").replace(" ", "T").slice(0, 16) : ""); setScheduleOpen(!scheduleOpen); }} aria-label="Atur konsultasi"><CalendarDays size={18} /></button>}
          </header>
          {admin && selected && scheduleOpen && <div className={styles.schedule}><label htmlFor="chat-schedule">Jadwal konsultasi</label><input id="chat-schedule" type="datetime-local" value={schedule} onChange={event => setSchedule(event.target.value)} /><button type="button" disabled={busy} onClick={() => update(selected, selected.status, schedule ? new Date(schedule).toISOString() : null)}>Simpan</button><button type="button" disabled={busy} onClick={() => update(selected, selected.status === "CLOSED" ? "OPEN" : "CLOSED")}>{selected.status === "CLOSED" ? "Buka kembali" : "Tutup konsultasi"}</button><button type="button" onClick={() => setScheduleOpen(false)} aria-label="Tutup pengaturan"><X size={16} /></button></div>}
          <div className={styles.messages} aria-live="polite">
            {creating && <div className={styles.welcome}><MessageCircle size={24} /><h3>Halo, ada yang bisa kami bantu?</h3><p>Ceritakan rencana pernikahan atau tanyakan layanan yang Anda butuhkan.</p></div>}
            {selected && !creating && <>
              {selected.scheduledAt && <div className={styles.dateChip}>Jadwal konsultasi {dateLabel(selected.scheduledAt)} · {new Date(selected.scheduledAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB</div>}
              {messages.map(message => {
                const mine = message.senderRole === (admin ? "ADMIN" : "CUSTOMER");
                return <div className={`${styles.messageRow} ${mine ? styles.mine : ""}`} key={message.id}><div className={styles.bubble}><p>{message.content}</p><small>{dateLabel(message.createdAt)} · {new Date(message.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })}</small></div></div>;
              })}
            </>}
            <div ref={bottom} />
          </div>
          {selected?.status === "CLOSED" && !creating ? <div className={styles.closed}>Konsultasi ini telah ditutup.{!admin && <button type="button" onClick={newChat}>Mulai percakapan baru</button>}</div> :
            <form className={styles.composer} onSubmit={send}><label htmlFor="chat-message" className={styles.srOnly}>Tulis pesan</label><textarea id="chat-message" rows={1} maxLength={5000} value={draft} onChange={event => setDraft(event.target.value)} onKeyDown={event => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Tulis pesan..." /><button type="submit" disabled={busy || !draft.trim()} aria-label="Kirim pesan"><Send size={19} /></button></form>}
        </> : <div className={styles.welcome}><MessageCircle size={26} /><h3>Pilih percakapan</h3><p>Pilih pesan pelanggan untuk mulai membalas.</p></div>}
      </section>
    </div>
  </>;
}
