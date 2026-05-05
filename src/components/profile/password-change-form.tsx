"use client";

import { useActionState, useRef } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  updatePassword,
  type UpdateProfileState,
} from "@/app/(site)/profile/actions";

export function PasswordChangeForm() {
  const t = useTranslations("PasswordForm");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<UpdateProfileState, FormData>(
    async (prev, formData) => {
      const result = await updatePassword(prev, formData);
      if (result?.ok) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="current_password">{t("current_password_label")}</Label>
        <Input
          id="current_password"
          name="current_password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="new_password">{t("new_password_label")}</Label>
        <Input
          id="new_password"
          name="new_password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
        <p className="text-muted-foreground text-xs">{t("new_password_hint")}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="confirm_password">{t("confirm_password_label")}</Label>
        <Input
          id="confirm_password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </div>

      {state?.error && (
        <p className="text-destructive text-sm" role="alert">
          {state.error}
        </p>
      )}

      {state?.ok && (
        <p
          className="text-sm text-emerald-600 dark:text-emerald-400"
          role="status"
        >
          {t("ok_message")}
        </p>
      )}

      <Button
        type="submit"
        variant="outline"
        disabled={pending}
        className="w-full sm:w-auto"
      >
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
