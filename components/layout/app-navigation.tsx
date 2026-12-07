"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  House,
  MessageCircle,
  Newspaper,
  Settings,
} from "lucide-react";
import clsx from "clsx";

const navigation = [
  { label: "Чат", href: "/chat", icon: MessageCircle },
  { label: "Жизнь", href: "/life", icon: BookOpenText },
  { label: "Новости", href: "/news", icon: Newspaper },
  { label: "Настройки", href: "/settings", icon: Settings },
];

const mobileNavigation = [
  { label: "Главная", href: "/", icon: House },
  ...navigation,
];

export function AppNavigation({
  variant = "sidebar",
}: {
  variant?: "sidebar" | "mobile";
}) {
  const pathname = usePathname();

  if (variant === "mobile") {
    return (
      <nav className="fixed inset-x-0 bottom-0 z-20 grid h-16 grid-cols-5 border-t border-line bg-white lg:hidden">
        {mobileNavigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex flex-col items-center justify-center gap-1 text-[11px]",
                {
                  "font-bold text-ink": active,
                  "text-stone-500": !active,
                },
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={active ? 2.25 : 1.75} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="grid gap-1" aria-label="Main navigation">
      {navigation.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={clsx(
              "flex h-11 items-center gap-3 rounded-xl px-3 text-sm",
              {
                "bg-sage/20 font-bold text-ink": active,
                "text-stone-500 hover:bg-stone-50 hover:text-ink": !active,
              },
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={18} strokeWidth={active ? 2.25 : 1.75} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
