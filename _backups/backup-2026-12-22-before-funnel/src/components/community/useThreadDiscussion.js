import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function useThreadDiscussion(threadId) {
  const [messages, setMessages] = useState([]);
  const [count, setCount] = useState(0);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const refreshCount = () => base44.entities.Reply.count({ thread_id: threadId }).then(setCount);
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [page, total] = await Promise.all([
        base44.entities.Reply.filter({ thread_id: threadId }, { sort: "-created_date", limit: 50 }),
        base44.entities.Reply.count({ thread_id: threadId }),
      ]);
      setMessages(page.items);
      setCount(total);
      setCursor(page.has_more ? page.next_cursor : null);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [threadId]);
  const posted = (message) => {
    setMessages((previous) => [message, ...previous]);
    refreshCount().catch((e) => setError(e.message));
  };
  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await base44.entities.Reply.filter({ thread_id: threadId }, { sort: "-created_date", limit: 50, cursor });
      setMessages((previous) => [...previous, ...page.items]);
      setCursor(page.has_more ? page.next_cursor : null);
    } catch (e) { setError(e.message); }
    finally { setLoadingMore(false); }
  };
  const remove = async (id) => {
    try {
      await base44.entities.Reply.delete(id);
      setMessages((previous) => previous.filter((message) => message.id !== id));
      await refreshCount();
    } catch (e) { setError(e.message); }
  };
  return { messages, count, cursor, loading, loadingMore, error, load, posted, loadMore, remove };
}