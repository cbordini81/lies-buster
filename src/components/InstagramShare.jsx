import React from "react";
import AnalysisSocialShare from "@/components/sharing/AnalysisSocialShare";

export default function InstagramShare({ result, subjectName }) {
  return <AnalysisSocialShare result={result} platform="Instagram" subjectName={subjectName} />;
}