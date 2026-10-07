import React from "react";
import AnalysisSocialShare from "@/components/sharing/AnalysisSocialShare";

export default function FacebookShare({ result }) {
  return <AnalysisSocialShare result={result} platform="Facebook" />;
}