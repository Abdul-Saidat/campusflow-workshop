"use client";

import { useSyncExternalStore } from "react";
import {
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/task-store";

export function useTasks() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
