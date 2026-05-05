"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LogOut, ShieldCheck, User as UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { signOut } from "@/app/(auth)/actions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Props = {
  displayName: string | null;
  avatarUrl: string | null;
  isAdmin: boolean;
};

export function UserMenu({ displayName, avatarUrl, isAdmin }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const t = useTranslations("Navbar");
  const initials = (displayName ?? "?").slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="hover:ring-ring/40 focus-visible:ring-ring relative h-9 w-9 cursor-pointer rounded-full ring-offset-2 outline-none focus-visible:ring-2">
        <Avatar className="h-9 w-9">
          {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName ?? ""} />}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">
            {displayName ?? "Sem nome"}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/profile")}>
          <UserIcon className="mr-2 h-4 w-4" />
          {t("myProfile")}
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem onClick={() => router.push("/admin")}>
            <ShieldCheck className="mr-2 h-4 w-4" />
            {t("backoffice")}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={pending}
          onClick={(event) => {
            event.preventDefault();
            startTransition(() => signOut());
          }}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
