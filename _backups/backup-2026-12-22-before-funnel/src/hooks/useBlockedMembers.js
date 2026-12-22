import { useCallback, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

// The blocked list is read once per session and shared by every community
// screen, so a block made in a thread is already in force in the messages tab.
// Records carry created_by_id, so the list is always this member's own.
let cache = null;
const listeners = new Set();

function publish() {
  for (const listener of listeners) listener(cache || []);
}

export default function useBlockedMembers() {
  const [blocks, setBlocks] = useState(cache || []);

  useEffect(() => {
    listeners.add(setBlocks);
    if (cache === null) {
      base44.entities.UserBlock.list("-created_date", 200)
        .then((items) => {
          cache = items || [];
          publish();
        })
        .catch(() => {
          cache = cache || [];
        });
    }
    return () => { listeners.delete(setBlocks); };
  }, []);

  const block = useCallback(async (userId, userName) => {
    if (!userId) return;
    if ((cache || []).some((b) => b.blocked_user_id === userId)) return;
    const record = await base44.entities.UserBlock.create({
      blocked_user_id: userId,
      blocked_user_name: userName || "",
    });
    cache = [record, ...(cache || [])];
    publish();
  }, []);

  const unblock = useCallback(async (userId) => {
    if (!userId) return;
    await base44.entities.UserBlock.deleteMany({ blocked_user_id: userId });
    cache = (cache || []).filter((b) => b.blocked_user_id !== userId);
    publish();
  }, []);

  const blockedIds = useMemo(() => blocks.map((b) => b.blocked_user_id), [blocks]);
  const isBlocked = useCallback((id) => !!id && blockedIds.includes(id), [blockedIds]);

  return { blocks, blockedIds, isBlocked, block, unblock };
}