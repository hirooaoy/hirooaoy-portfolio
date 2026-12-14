"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./door-gallery.module.css";

const doors = [
  { id: "knotwood", name: "Knotwood" },
  { id: "bookbinders-door", name: "Bookbinder’s Door" },
  { id: "pennant-gate", name: "Pennant Gate" },
  { id: "briar-door", name: "Briar Door" },
  { id: "keyhole-keep", name: "Keyhole Keep" },
  { id: "toadstool-cellar", name: "Toadstool Cellar" },
  { id: "fallen-slab", name: "Fallen Slab" },
  { id: "bellkeepers-gate", name: "Bellkeeper’s Gate" },
  { id: "moon-wheel", name: "Moon Wheel" },
  { id: "antler-door", name: "Antler Door" },
];

const imagePath = (id: string) => `/door-drawings/${id}.jpg`;

export default function DoorGallery() {
  const lightbox = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const door = doors[active];

  function showDoor(index: number) {
    setActive(index);
    lightbox.current?.showModal();
  }

  function move(step: number) {
    setActive((index) => (index + step + doors.length) % doors.length);
  }

  return (
    <main className={styles.gallery}>
      <h1>Ten ink doors</h1>
      <ol className={styles.drawings}>
        {doors.map(({ id, name }, index) => (
          <li key={id}>
            <button type="button" className={styles.thumbnail} aria-haspopup="dialog" onClick={() => showDoor(index)}>
              <Image src={imagePath(id)} alt="" width={1200} height={1200} sizes="(max-width: 600px) 48vw, (max-width: 850px) 32vw, 22vw" />
              <span>{index + 1}. {name}</span>
            </button>
          </li>
        ))}
      </ol>
      <dialog
        ref={lightbox}
        className={styles.lightbox}
        aria-labelledby="selected-door"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
      >
        <header>
          <h2 aria-live="polite" id="selected-door">{active + 1}. {door.name}</h2>
          <button type="button" onClick={() => lightbox.current?.close()}>Close</button>
        </header>
        <Image key={door.id} src={imagePath(door.id)} alt={door.name} width={1200} height={1200} sizes="(max-width: 700px) 95vw, 650px" />
        <footer>
          <button type="button" onClick={() => move(-1)}>← Previous</button>
          <button type="button" onClick={() => move(1)}>Next →</button>
        </footer>
      </dialog>
    </main>
  );
}
