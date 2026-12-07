"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Task } from "@/lib/types";
import { api } from "@/lib/client-api";
import { dateLabel } from "@/lib/utils";
export function ChecklistRows({ tasks }: { tasks: Task[] }) {
  const router = useRouter(); const [busy, setBusy] = useState<string | null>(null);
  async function toggle(task: Task) { setBusy(task.id); try { await api(`/api/data/tasks?id=${task.id}`, "PATCH", { status: task.status === "DONE" ? "TODO" : "DONE" }); toast.success("Checklist diperbarui."); router.refresh(); } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); } }
  if (!tasks.length) return <p className="form-hint">Tim belum menambahkan tugas untuk acara ini.</p>;
  return <>{tasks.map(task => <label className={`task-row ${task.status === "DONE" ? "completed" : ""}`} key={task.id}><input type="checkbox" aria-label={task.title} checked={task.status === "DONE"} disabled={busy === task.id} onChange={() => toggle(task)} /><div><h3>{task.title}</h3><p>{task.deadline ? dateLabel(task.deadline) : "Belum ada tenggat"} · {task.assignee}</p></div></label>)}</>;
}
