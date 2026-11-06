import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { displayName } from "@/lib/userName";
import ConversationList from "./ConversationList";
import ConversationView from "./ConversationView";
import useBlockedMembers from "@/hooks/useBlockedMembers";

export default function DirectMessages({ user, initialRecipientId, initialRecipientName, onBack, onOpenConversation }) {
  const { t } = useLanguage();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const myId = user?.id;
  const myName = displayName(user) || user?.email || t("community.member");
  // A blocked member's conversation is gone from this list.
  const { isBlocked } = useBlockedMembers();

  // The open conversation is the one named in the URL. Its name arrives with
  // the tap, and a cold open reads it back from the loaded conversations.
  const activePartner = initialRecipientId
    ? {
        id: initialRecipientId,
        name:
          initialRecipientName ||
          conversations.find((c) => c.id === initialRecipientId)?.name ||
          t("community.member"),
      }
    : null;

  const loadConversations = useCallback(async () => {
    if (!myId) return;
    try {
      const items = await base44.entities.DirectMessage.filter({}, "-created_date", 500);
      const map = {};
      for (const m of items || []) {
        const isSender = m.created_by_id === myId;
        const partnerId = isSender ? m.recipient_id : m.created_by_id;
        if (!partnerId || isBlocked(partnerId)) continue;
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
  }, [myId, isBlocked]);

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
        <ConversationView partner={activePartner} myId={myId} myName={myName} onBack={onBack} />
      ) : (
        <ConversationList
          conversations={conversations}
          loading={loading}
          onOpen={onOpenConversation}
          onBack={onBack}
          onRefresh={loadConversations}
        />
      )}
    </div>
  );
}