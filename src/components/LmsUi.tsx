'use client';
import { type ReactNode, type FormEvent } from 'react';
export const panel = 'rounded-xl border border-slate-700 bg-slate-900/70 p-5 space-y-4';
export const field = 'w-full rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-sm text-slate-100';
export const button = 'rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-40';
export const secondary = 'rounded-md border border-slate-600 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:opacity-40';
export function Field({ label, children }: {label: string; children: ReactNode}) { return <label className="block space-y-1 text-sm text-slate-300"><span>{label}</span>{children}</label>; }
export function Box({title, children}: {title: string; children: ReactNode}) { return <section className={panel}><h2 className="text-lg font-semibold text-white">{title}</h2>{children}</section>; }
export function Submit({children, busy}: {children: ReactNode; busy?: boolean}) { return <button type="submit" disabled={busy} className={button}>{busy ? 'Working…' : children}</button>; }
export function formValues(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget).entries());
}
export function formatDate(value?: string | null) { return value ? new Date(value).toLocaleString('en-NG', { timeZone: 'Africa/Lagos' }) + ' WAT' : '—'; }
export function money(kobo: number) { return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(kobo / 100); }
export function localDate(value?: string | null) { if (!value) return ''; const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16); }
export function ModuleSelect({modules, value, name='moduleId'}:{modules: {_id:string;title:string;archived?:boolean}[];value?:string;name?:string}) { return <select name={name} defaultValue={value || ''} required className={field}><option value="" disabled>Select module</option>{modules.filter(m=>!m.archived).map(m=><option key={m._id} value={m._id}>{m.title}</option>)}</select>; }
