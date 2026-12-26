"use server";

import { processAndSendLogoBrief, type LogoBriefData } from "@/lib/logo-brief";

export async function submitLogoBrief(data: LogoBriefData) {
  return processAndSendLogoBrief(data);
}
