"use client";

import Link from "next/link";
import { PLATFORM_CONFIG } from "@/lib/utils";
import { Platform } from "@/lib/types";

export default function CategoryGrid() {
  const categories = Object.entries(PLATFORM_CONFIG) as [Platform, typeof PLATFORM_CONFIG[Platform]][];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {categories.map(([key, config]) => (
        <Link
          key={key}
          href={`/${config.slug}`}
          className={`group flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-5 hover:border-accent/50 transition-all duration-200 hover:shadow-lg hover:shadow-accent/5`}
        >
          <span className="text-3xl">{config.icon}</span>
          <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">
            {config.label}
          </span>
        </Link>
      ))}
    </div>
  );
}
