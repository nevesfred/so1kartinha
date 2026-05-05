"use client";

import { useActionState } from "react";
import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  reviewVerification,
  type ReviewState,
} from "@/app/(site)/admin/verifications/[id]/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ReviewForm({ verificationId }: { verificationId: string }) {
  const t = useTranslations("AdminVerifications");
  const action = reviewVerification.bind(null, verificationId);
  const [state, formAction, pending] = useActionState<ReviewState, FormData>(
    action,
    null,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="notes">
          {t("notesLabelShort")}{" "}
          <span className="text-muted-foreground">{t("notesRequiredHint")}</span>
        </Label>
        <Textarea
          id="notes"
          name="notes"
          rows={3}
          placeholder={t("notesPlaceholder")}
          maxLength={500}
          disabled={pending}
        />
      </div>

      {state?.error && (
        <p className="bg-destructive/10 text-destructive rounded-md p-3 text-sm">
          {state.error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button
          type="submit"
          name="decision"
          value="approved"
          className="h-11"
          disabled={pending}
        >
          <Check className="mr-2 h-4 w-4" />
          {t("approve")}
        </Button>
        <Button
          type="submit"
          name="decision"
          value="rejected"
          variant="destructive"
          className="h-11"
          disabled={pending}
        >
          <X className="mr-2 h-4 w-4" />
          {t("reject")}
        </Button>
      </div>
    </form>
  );
}
