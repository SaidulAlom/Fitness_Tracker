import { createClient } from '@insforge/sdk';
import { cookies } from 'next/headers';

export function createInsForgeServerClient(accessToken?: string) {
  return createClient({
    baseUrl: process.env.NEXT_PUBLIC_INSFORGE_URL!,
    anonKey: process.env.INSFORGE_ANON_KEY!,
    isServerMode: true,
    edgeFunctionToken: accessToken,
  });
}

export async function getServerUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('insforge_access_token')?.value;
  if (!accessToken) return null;
  const insforge = createInsForgeServerClient(accessToken);
  const { data, error } = await insforge.auth.getCurrentUser();
  if (error || !data?.user) return null;
  return data.user;
}
