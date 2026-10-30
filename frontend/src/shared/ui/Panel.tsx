import type { HTMLAttributes } from 'react';
export function Panel({className='',...props}:HTMLAttributes<HTMLElement>){return <section {...props} className={`rounded-xl border border-line bg-surface p-5 shadow-panel sm:p-6 ${className}`}/>;}
