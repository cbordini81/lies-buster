import React from "react";
import { Card } from "@/components/ui/card";
import LoadingPlaceholder from "@/components/trends/LoadingPlaceholder";

export default function StatCard({ icon: Icon, label, value, tone, loading }) {
  return (
    <Card className="p-5 rounded-2xl border-border shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
          <Icon className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          {loading ? <LoadingPlaceholder /> : <p className="text-2xl font-semibold tracking-tight text-card-foreground leading-tight">{value}</p>}
        </div>
      </div>
    </Card>
  );
}