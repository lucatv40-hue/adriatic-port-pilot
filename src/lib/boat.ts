import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { Boat } from "./ports";

// cruise_speed was added after the generated types; keep the boats table loosely typed here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const boats = () => (supabase as any).from("boats");

const MODE = "ra-onlyfit";
const EVT = "ra-boat";

/** Profilo barca salvato nell'account; il filtro "solo adatti" resta sul dispositivo. */
export function useBoat() {
  const [user, setUser] = useState<User | null>(null);
  const [boat, setBoat] = useState<Boat | null>(null);
  const [onlyFit, setOnlyFitS] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      setOnlyFitS(localStorage.getItem(MODE) === "1");
      const { data: { user } } = await supabase.auth.getUser();
      if (!alive) return;
      setUser(user);
      if (user) {
        const { data } = await boats().select("name,length,beam,draft,cruise_speed").eq("user_id", user.id).maybeSingle();
        if (alive) setBoat(data ? { name: data.name, length: Number(data.length), beam: Number(data.beam), draft: Number(data.draft), cruiseSpeed: data.cruise_speed == null ? undefined : Number(data.cruise_speed) } : null);
      } else setBoat(null);
      if (alive) setLoading(false);
    };
    void load();
    const { data: sub } = supabase.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN" || e === "SIGNED_OUT") void load(); });
    const onEvt = () => void load();
    window.addEventListener(EVT, onEvt);
    return () => { alive = false; sub.subscription.unsubscribe(); window.removeEventListener(EVT, onEvt); };
  }, []);

  const save = async (b: Boat | null) => {
    if (!user) throw new Error("Accedi per salvare la barca");
    const { error } = b
      ? await boats().upsert({ user_id: user.id, name: b.name ?? "", length: b.length, beam: b.beam, draft: b.draft, cruise_speed: b.cruiseSpeed ?? null, updated_at: new Date().toISOString() })
      : await boats().delete().eq("user_id", user.id);
    if (error) throw error;
    window.dispatchEvent(new Event(EVT));
  };
  const setOnlyFit = (v: boolean) => { localStorage.setItem(MODE, v ? "1" : "0"); setOnlyFitS(v); window.dispatchEvent(new Event(EVT)); };
  return { user, boat, onlyFit, setOnlyFit, save, loading };
}
