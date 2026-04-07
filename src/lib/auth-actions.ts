'use server';

import { cookies } from 'next/headers';
import { createInsForgeServerClient } from '@/lib/insforge-server';
import { redirect } from 'next/navigation';

const cookieOpts = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

async function setAuthCookies(accessToken: string, refreshToken: string) {
  const store = await cookies();
  store.set('insforge_access_token', accessToken, { ...cookieOpts, maxAge: 60 * 15 });
  store.set('insforge_refresh_token', refreshToken, { ...cookieOpts, maxAge: 60 * 60 * 24 * 7 });
}

async function clearAuthCookies() {
  const store = await cookies();
  store.delete('insforge_access_token');
  store.delete('insforge_refresh_token');
}

export async function signIn(_: unknown, formData: FormData) {
  const insforge = createInsForgeServerClient();
  const { data, error } = await insforge.auth.signInWithPassword({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  });
  if (error || !data?.accessToken) return { error: error?.message ?? 'Sign in failed.' };
  await setAuthCookies(data.accessToken, data.refreshToken ?? '');
  redirect('/progress');
}

export async function signUp(_: unknown, formData: FormData) {
  const insforge = createInsForgeServerClient();
  const { data, error } = await insforge.auth.signUp({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
    name: String(formData.get('name') ?? '').trim(),
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/sign-in`,
  });
  if (error) return { error: error.message };
  if (data?.requireEmailVerification) return { verify: true, email: String(formData.get('email')) };
  if (data?.accessToken) {
    await setAuthCookies(data.accessToken, data.refreshToken ?? '');
    redirect('/progress');
  }
  return { error: 'Unexpected response.' };
}

export async function verifyEmail(_: unknown, formData: FormData) {
  const insforge = createInsForgeServerClient();
  const { data, error } = await insforge.auth.verifyEmail({
    email: String(formData.get('email') ?? '').trim(),
    otp: String(formData.get('otp') ?? '').trim(),
  });
  if (error || !data?.accessToken) return { error: error?.message ?? 'Invalid code.' };
  await setAuthCookies(data.accessToken, data.refreshToken ?? '');
  redirect('/progress');
}

export async function signOut() {
  await clearAuthCookies();
  redirect('/');
}

export async function sendResetEmail(_: unknown, formData: FormData) {
  const insforge = createInsForgeServerClient();
  const email = String(formData.get('email') ?? '').trim();
  const { error } = await insforge.auth.sendResetPasswordEmail({
    email,
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  });
  if (error) return { error: error.message };
  return { sent: true, email };
}

export async function resetPassword(_: unknown, formData: FormData) {
  const insforge = createInsForgeServerClient();
  const email = String(formData.get('email') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim();
  const newPassword = String(formData.get('password') ?? '');

  const { data, error } = await insforge.auth.exchangeResetPasswordToken({ email, code });
  if (error || !data?.token) return { error: error?.message ?? 'Invalid or expired code.' };

  const { error: resetError } = await insforge.auth.resetPassword({ newPassword, otp: data.token });
  if (resetError) return { error: resetError.message };

  redirect('/sign-in');
}
