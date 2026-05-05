"use client";

import { useActionState, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  submitVerification,
  type SubmitVerificationState,
} from "@/app/(site)/profile/verification/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function VerificationForm() {
  const t = useTranslations("VerificationForm");
  const [state, action, pending] = useActionState<
    SubmitVerificationState,
    FormData
  >(submitVerification, null);
  const [fileName, setFileName] = useState<string | null>(null);

  return (
    <form action={action} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="document_type">{t("document_type_label")}</Label>
        <Select
          name="document_type"
          defaultValue="national_id"
          disabled={pending}
        >
          <SelectTrigger id="document_type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="national_id">{t("doc_national_id")}</SelectItem>
            <SelectItem value="passport">{t("doc_passport")}</SelectItem>
            <SelectItem value="drivers_license">
              {t("doc_drivers_license")}
            </SelectItem>
            <SelectItem value="other">{t("doc_other")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="document">{t("document_label")}</Label>
        <Input
          id="document"
          name="document"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          required
          disabled={pending}
          onChange={(e) =>
            setFileName(e.currentTarget.files?.[0]?.name ?? null)
          }
        />
        <p className="text-muted-foreground text-xs">
          {fileName ?? t("document_hint")}
        </p>
      </div>

      <div className="bg-primary/5 ring-primary/15 flex items-start gap-3 rounded-xl p-4 text-sm ring-1">
        <ShieldCheck className="text-primary mt-0.5 h-4 w-4 shrink-0" />
        <p className="text-foreground/90">
          {t("privacy_prefix")}{" "}
          <span className="font-semibold">{t("verified_word")}</span>
          {t("privacy_suffix")}
        </p>
      </div>

      {state?.error && (
        <p className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          {state.error}
        </p>
      )}

      <Button type="submit" className="h-11 w-full text-base" disabled={pending}>
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
