"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { signIn, type AuthState } from "../actions";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const t = useTranslations("Login");
  const [state, action, pending] = useActionState<AuthState, FormData>(
    signIn,
    null,
  );
  const params = useSearchParams();
  const justSignedUp = params.get("signup") === "success";
  const oauthError = params.get("error") === "auth";

  return (
    <Card className="shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl">{t("title")}</CardTitle>
        <CardDescription>{t("subtitle")}</CardDescription>
      </CardHeader>
      <CardContent>
        {justSignedUp && (
          <p className="bg-primary/10 text-primary mb-4 rounded-md p-3 text-sm">
            {t("just_signed_up")}
          </p>
        )}
        {oauthError && (
          <p className="bg-destructive/10 text-destructive mb-4 rounded-md p-3 text-sm">
            {t("oauth_error")}
          </p>
        )}
        <form action={action} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("email_label")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={pending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t("password_label")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={pending}
            />
          </div>
          {state?.error && (
            <p className="text-destructive text-sm">{state.error}</p>
          )}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? t("submitting") : t("submit")}
          </Button>
        </form>
        <div className="mt-6">
          <OAuthButtons />
        </div>
      </CardContent>
      <CardFooter className="text-muted-foreground justify-center text-sm">
        {t("no_account")}{" "}
        <Link href="/signup" className="text-primary ml-1 font-medium">
          {t("create_one")}
        </Link>
      </CardFooter>
    </Card>
  );
}
