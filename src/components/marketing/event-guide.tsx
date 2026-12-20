import { ArrowUpRight, ChevronDown, Instagram, MessageCircle } from "lucide-react";
import styles from "./event-guide.module.css";

const services = [
  ["Event Planner", "Menyusun konsep, anggaran, dan jadwal acara."],
  ["Event Organizer", "Mengatur kru, vendor, dan alur tamu saat acara."],
  ["Wedding Planner", "Merancang rangkaian pernikahan bersama pasangan dan keluarga."],
  ["Wedding Organizer", "Mendampingi pengantin dan memandu prosesi pada hari H."],
];

const schedule = [
  { title: "Persiapan pagi", hours: "03.00–07.40", events: [
    ["03.00", "Rias pengantin dimulai, dilanjutkan dengan rias keluarga dan persiapan busana akad."],
    ["06.00", "Kru memeriksa area akad, tata suara, dan kesiapan vendor."],
    ["07.00", "Fotografer mengabadikan persiapan pengantin."],
    ["07.40", "Keluarga menyambut rombongan besan. Pengantin memohon izin kepada orang tua."],
  ] },
  { title: "Akad & prosesi adat", hours: "08.00–11.00", events: [
    ["08.00", "Pembacaan ayat suci dan ijab kabul, dilanjutkan dengan penandatanganan buku nikah serta penyerahan mahar."],
    ["09.10", "Sungkeman kepada orang tua."],
    ["09.30", "Foto keluarga dan persiapan berganti busana."],
    ["11.00", "Arak-arakan Minang, tari pasambahan, lalu tari piring saat pengantin bersanding."],
  ] },
  { title: "Resepsi siang & malam", hours: "12.00–selesai", events: [
    ["12.00", "Santap siang dan foto keluarga, disusul jeda salat Zuhur."],
    ["13.00", "Pengantin menyambut tamu dengan iringan musik."],
    ["16.00", "Pengantin kembali memasuki area resepsi untuk foto keluarga, kuis, dan lempar bunga."],
    ["18.00", "Jeda Magrib. Kru menyiapkan prosesi masuk malam dan pemotongan kue."],
    ["20.00", "Ramah tamah, hiburan musik, dan sesi foto hingga selesai."],
  ] },
];

export function EventGuide() {
  return (
    <section className={`container section ${styles.guide}`} aria-label="Jenis layanan dan contoh rundown Arsanala">
      <div className={styles.promo}>
        <h2>Perencanaan event<br /><em>dan pernikahan</em></h2>
        <dl className={styles.services}>
          {services.map(([name, description]) => (
            <div key={name}><dt>{name}</dt><dd>{description}</dd></div>
          ))}
        </dl>
        <div className={styles.contacts}>
          <a className={styles.whatsapp} href="https://wa.me/6288807269350" target="_blank" rel="noreferrer">
            <MessageCircle size={17} /> Hubungi via WhatsApp <ArrowUpRight size={15} />
          </a>
          <a href="https://www.instagram.com/arsanala_project/" target="_blank" rel="noreferrer">
            <Instagram size={16} /> @arsanala_project
          </a>
        </div>
      </div>
      <div id="contoh-rundown" className={styles.rundown}>
        <h2>Contoh rundown pernikahan</h2>
        <p>Akad dan resepsi adat Minang dalam satu hari. Seluruh waktu dalam WIB.</p>
        {schedule.map(({ title, hours, events }, index) => (
          <details key={title} open={index === 0}>
            <summary>
              <span><small>{hours}</small><strong>{title}</strong></span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            <ol>{events.map(([time, description]) => (
              <li key={time}><time dateTime={time.replace(".", ":")}>{time}</time><span>{description}</span></li>
            ))}</ol>
          </details>
        ))}
      </div>
    </section>
  );
}
