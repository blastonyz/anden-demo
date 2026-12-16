"use client";

import { useRef, useState } from "react";
import Habitacion from "./Habitacion";

export default function Vista360() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  return <>
    <button className="pill cat panorama-link" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      setOpen(true);
    }}>Dormitorio 360°</button>
    <dialog ref={dialog} className="panorama-view" aria-label="Dormitorio 360°" onClose={() => setOpen(false)}>
      {open && <Habitacion onClose={() => dialog.current?.close()} />}
    </dialog>
  </>;
}
