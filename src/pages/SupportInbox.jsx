import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Link } from "react-router-dom";
import SupportConversation from "@/components/support/SupportConversation";
import AdminDataBackup from "@/components/AdminDataBackup";
import { Loader2, Inbox, MailOpen, MailCheck, Archive, ArrowLeft, RefreshCw } from "lucide-react";

const STATUS_TABS = [
  { key: "new", label: "New", icon: MailOpen },
  { key: "replied", label: "Replied", icon: MailCheck },
  { key: "archived", label: "Archived", icon: Archive },
];

export default function SupportInbox() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("new");
  const [selected, setSelected] = useState(null);
  const [checkingMail, setCheckingMail] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    try {
      const { items } = await base44.entities.SupportMessage.filter(
        { status: activeTab },
        { sort: "-created_date", limit: 100 }
      );
      setMessages(items);
    } catch (e) {
      setMessages([]);
    }
    setLoading(false);
  }, [activeTab]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleReplied = (id, replyBody) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setSelected(null);
  };

  // Pulls anything new out of support@liesbuster.com into this inbox.
  const handleCheckMail = async () => {
    setCheckingMail(true);
    try {
      await base44.functions.invoke("support-mail-import", { recent: true });
      await loadMessages();
    } catch (e) {
      // ignore
    }
    setCheckingMail(false);
  };

  const handleArchive = async () => {
    if (!selected) return;
    try {
      await base44.entities.SupportMessage.update(selected.id, { status: "archived" });
      setMessages((prev) => prev.filter((m) => m.id !== selected.id));
      setSelected(null);
    } catch (e) {
      // ignore
    }
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-600 font-medium">Admin access required</p>
          <Link to="/analyze" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">Back to app</Link>
        </div>
      </div>
    );
  }

  if (selected) {
    return (
      <div className="min-h-screen bg-white pt-safe pb-safe">
        <div className="max-w-2xl mx-auto h-screen flex flex-col">
          <SupportConversation
            message={selected}
            onBack={() => setSelected(null)}
            onReplied={handleReplied}
            onArchive={handleArchive}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Inbox className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Support Inbox</h1>
          <button
            onClick={handleCheckMail}
            disabled={checkingMail}
            className="ml-auto flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 transition"
            title="Check support@liesbuster.com for new mail"
          >
            {checkingMail ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Check mail
          </button>
        </div>

        <AdminDataBackup />

        {/* Status tabs */}
        <div className="flex gap-1 mb-4 bg-slate-100 rounded-xl p-1">
          {STATUS_TABS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-sm font-medium transition ${
                activeTab === key ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <p className="text-sm">No {activeTab} messages</p>
          </div>
        ) : (
          <div className="space-y-2">
            {messages.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelected(m)}
                className="w-full text-left bg-white rounded-xl p-4 shadow-sm border border-slate-100 hover:border-slate-200 hover:shadow transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900 truncate">{m.name}</p>
                    <p className="text-xs text-slate-400 truncate mb-1">{m.email}</p>
                    <p className="text-sm text-slate-600 line-clamp-2">{m.message}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                    {new Date(m.created_date).toLocaleDateString("en-AU", { day: "numeric", month: "short" })}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}