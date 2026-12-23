import { cookies } from "next/headers";

export const ACTIVE_CLIENT_COOKIE = "active_client_id";
export const CLIENT_VIEW_COOKIE = "view_as_client";

export async function getActiveClientId(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACTIVE_CLIENT_COOKIE)?.value ?? null;
}

export async function getViewAsClient(): Promise<boolean> {
  const store = await cookies();
  return store.get(CLIENT_VIEW_COOKIE)?.value === "1";
}
