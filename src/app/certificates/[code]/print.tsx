'use client';
export default function PrintCertificate() { return <button className="rounded bg-indigo-700 px-4 py-2 text-white" onClick={() => window.print()}>Print / save as PDF</button>; }
