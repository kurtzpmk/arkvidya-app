import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Mescla classes Tailwind resolvendo conflitos (ex.: bg-white + bg-slate-900 -> vence o último).
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function Button({ className, ...props }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        "flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-gold-500 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        "flex w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-gold-500 disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export function Avatar({ className, ...props }) {
  return <span className={cn("relative flex shrink-0 overflow-hidden rounded-full", className)} {...props} />;
}

export function AvatarFallback({ className, ...props }) {
  return <span className={cn("flex h-full w-full items-center justify-center rounded-full", className)} {...props} />;
}

export function AvatarImage({ className, ...props }) {
  return <img className={cn("h-full w-full object-cover", className)} alt="" {...props} />;
}
