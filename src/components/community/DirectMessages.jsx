import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { displayName } from "@/lib/userName";
import ConversationList from "./ConversationList";
import ConversationView from "./ConversationView";

export default function DirectMessages({ user, initialRecipientId, initialRecipientName, onBack }) {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState([]);
  const [activePartner, setActivePartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const myId = user?.id;
  const myName = displayName(user) || user?.email || t("community.member");

  useEffect(() => {
    if (initialRecipientId) {
      setActivePartner({ id: initialRecipientId, name: initialRecipientName || t("community.member") });
    }
  }, [initialRecipientId, initialRecipientName]);

  const loadConversations = useCallback(async () => {
    if (!myId) return;
    try {
      const items = await base44.entities.DirectMessage.filter({}, "-created_date", 500);
      const map = {};
      for (const m of items || []) {
        const isSender = m.created_by_id === myId;
        const partnerId = isSender ? m.recipient_id : m.created_by_id;
        if (!partnerId) continue;
        const partnerName = isSender ? m.recipient_name : m.sender_name;
        if (!map[partnerId]) {
          map[partnerId] = { id: partnerId, name: partnerName || t("community.member"), lastMessage: "", lastDate: m.created_date, unread: 0 };
        }
        map[partnerId].lastMessage = m.body;
        map[partnerId].lastDate = m.created_date;
        if (partnerName) map[partnerId].name = partnerName;
        if (!isSender && !m.read) map[partnerId].unread++;
      }
      const list = Object.values(map).sort((a, b) => new Date(b.lastDate) - new Date(a.lastDate));
      setConversations(list);
    } catch (e) {
      // ignore
    }
    setLoading(false);
  }, [myId]);

  useEffect(() => {
    loadConversations();
    // A burst of messages used to fire one full reload per event; coalesce them
    // into a single refresh.
    let timer = null;
    const unsub = base44.entities.DirectMessage.subscribe(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        loadConversations();
      }, 400);
    });
    return () => {
      if (timer) clearTimeout(timer);
      unsub();
    };
  }, [loadConversations]);

  return (
    <div className="max-w-3xl mx-auto">
      {activePartner ? (
        <ConversationView partner={activePartner} myId={myId} myName={myName} onBack={() => setActivePartner(null)} />
      ) : (
        <ConversationList conversations={conversations} loading={loading} onOpen={setActivePartner} onBack={onBack} />
      )}
    </div>
  );
}