"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { collection, getDocs, query, where } from "firebase/firestore";
import { ArrowLeft, ChevronLeft, ChevronRight, Shuffle, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { db, isFirebaseConfigured } from "@/lib/firebase-client";
import type { Pose, Setting } from "@/lib/types";
import { Brand } from "./brand";

export function PoseGallery({ setting, custom = false }: { setting: Setting; custom?: boolean }) {
  const [poses, setPoses] = useState<Pose[]>([]);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [active, setActive] = useState<number | null>(null);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    getDocs(query(collection(db, "poses"), where("settingIds", "array-contains", setting.id)))
      .then((snapshot) => setPoses(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }) as Pose)))
      .finally(() => setLoading(false));
  }, [setting.id]);

  const move = useCallback((direction: number) => {
    setActive((value) => value === null ? null : (value + direction + poses.length) % poses.length);
  }, [poses.length]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  async function requestSpot() {
    const response = await fetch("/api/setting-requests", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: setting.name }),
    });
    if (response.ok) setRequested(true);
  }

  return <main className="grain min-h-screen">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <header className="flex h-24 items-center justify-between"><Brand/><Link href="/" className="focus-ring inline-flex items-center gap-2 rounded-full border border-black/20 bg-white px-4 py-2 text-sm font-bold hover:border-black"><ArrowLeft className="size-4"/>All spots</Link></header>
      <section className="border-y border-black/15 py-10 sm:py-14"><div className="flex items-end justify-between gap-4"><div><span className="text-5xl">{setting.emoji}</span><p className="mt-5 font-mono text-xs uppercase tracking-[.2em] text-[#77776f]">Pose guide</p><h1 className="mt-1 text-5xl font-black tracking-[-.06em] sm:text-7xl">{setting.name}</h1></div>{poses.length > 1 && <button onClick={() => setActive(Math.floor(Math.random() * poses.length))} className="focus-ring mb-1 inline-flex items-center gap-2 rounded-full bg-[var(--lime)] px-5 py-3 text-sm font-bold"><Shuffle className="size-4"/>Surprise me</button>}</div></section>
      <section className="py-8">
        {loading ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3,4,5,6].map((item) => <div key={item} className="aspect-[3/4] animate-pulse rounded-3xl bg-black/10"/>)}</div> : poses.length === 0 ? <div className="mx-auto flex min-h-[45vh] max-w-lg flex-col items-center justify-center text-center"><div className="mb-5 grid size-20 place-items-center rounded-full bg-white text-4xl shadow-sm">{setting.emoji}</div><h2 className="text-3xl font-bold tracking-tight">New poses coming soon for this spot.</h2><p className="mt-3 text-[#66665f]">We’re working on it. Try another setting while we get the angles right.</p>{custom ? requested ? <p className="mt-7 rounded-full bg-[var(--lime)] px-6 py-3 font-bold">Request sent — thanks!</p> : <button onClick={requestSpot} className="focus-ring mt-7 rounded-full bg-[var(--orange)] px-6 py-3 font-bold text-white">Request this spot</button> : <Link href="/" className="focus-ring mt-7 rounded-full bg-black px-6 py-3 font-bold text-white">Browse other spots</Link>}</div> : <div className="masonry">{poses.map((pose, index) => <button key={pose.id} onClick={() => setActive(index)} className="focus-ring group mb-4 w-full break-inside-avoid overflow-hidden rounded-3xl bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><div className="relative aspect-[4/5] overflow-hidden"><Image src={pose.imageUrl} alt={pose.title} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.03]"/></div><div className="p-5"><h2 className="text-lg font-bold">{pose.title}</h2><p className="mt-1 text-sm leading-relaxed text-[#66665f]">{pose.description}</p></div></button>)}</div>}
      </section>
    </div>
    <Dialog.Root open={active !== null} onOpenChange={(open) => !open && setActive(null)}><Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md"/><Dialog.Content className="fixed inset-0 z-50 flex flex-col bg-[#10100f] text-white sm:inset-5 sm:rounded-3xl"><Dialog.Title className="sr-only">Pose preview</Dialog.Title>{active !== null && poses[active] && <><div className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6"><span className="font-mono text-xs text-white/60">{active + 1} / {poses.length}</span><Dialog.Close className="focus-ring grid size-10 place-items-center rounded-full bg-white/10"><X/></Dialog.Close></div><div className="relative min-h-0 flex-1"><Image src={poses[active].imageUrl} alt={poses[active].title} fill sizes="100vw" className="object-contain" priority/><button onClick={() => move(-1)} aria-label="Previous pose" className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/45"><ChevronLeft/></button><button onClick={() => move(1)} aria-label="Next pose" className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/45"><ChevronRight/></button></div><div className="shrink-0 px-5 py-5 sm:px-8"><h2 className="text-xl font-bold">{poses[active].title}</h2><p className="mt-1 max-w-2xl text-sm leading-relaxed text-white/65">{poses[active].description}</p></div></>}</Dialog.Content></Dialog.Portal></Dialog.Root>
  </main>;
}
