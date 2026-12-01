"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, RefreshCw, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Notice, PageSkeleton } from "@/components/ui";

import {
  useCompleteCashPayment,
  usePayment,
} from "@/hooks/payment/payment.hook";


import { useOpenFile } from "@/hooks/use-open-file";

import type {
  PaymentDetailPermissions,
  PaymentDetailRoutes,
  PaymentDetailTab,
  PaymentDetailVariant,
  PaymentDetailSource,
  PaymentView,
} from "@/types/payment/ui";

import {
  PaymentDetailView,
  type PaymentDetailViewProps,
} from "./payment-detail-view";

import { errorMessage } from "@/utils/helpers";
import { useTaxpayerPayment } from "@/hooks/taxpayer/use-taxpayer-payments";

export type PaymentDetailProps = {
  paymentId: string;
  routes?: PaymentDetailRoutes;
  can?: PaymentDetailPermissions;

  /** Determines which API endpoint supplies the payment. */
  source?: PaymentDetailSource;

  /** Determines how the payment detail is displayed. */
  variant?: PaymentDetailVariant;

  defaultTab?: PaymentDetailTab;

  /** Where "Back" goes. Ignored if onBack is given. */
  backHref?: string;

  onBack?: () => void;
} & Pick<PaymentDetailViewProps, "headerActions" | "notice" | "extra">;

/**
 * Data container:
 * - Management source uses the management payment endpoint.
 * - Taxpayer source uses the taxpayer payment endpoint.
 *
 * Both queries are declared unconditionally to follow React hook rules.
 * Only the selected query is enabled.
 */
export function PaymentDetail({
  paymentId,
  source = "management",
  backHref,
  onBack,
  ...viewProps
}: PaymentDetailProps) {
  const router = useRouter();

  const isTaxpayer = source === "taxpayer";

  /* ---------------------------------------------------------------------- */
  /* Payment queries                                                        */
  /* ---------------------------------------------------------------------- */

  const managementQuery = usePayment(
    paymentId,
    Boolean(paymentId) && !isTaxpayer,
  );

  const taxpayerQuery = useTaxpayerPayment(
    paymentId,
    Boolean(paymentId) && isTaxpayer,
  );

  const activeQuery = isTaxpayer ? taxpayerQuery : managementQuery;

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = activeQuery;

  // Remove this cast once the shared payment types match both API resources.
  const payment = response?.data as unknown as PaymentView | undefined;

  /* ---------------------------------------------------------------------- */
  /* Mutations and file handling                                            */
  /* ---------------------------------------------------------------------- */

  const completeCash = useCompleteCashPayment();

  const { openFile, isOpening } = useOpenFile();

  /* ---------------------------------------------------------------------- */
  /* Navigation                                                             */
  /* ---------------------------------------------------------------------- */

  const goBack =
    onBack ?? (backHref ? () => router.push(backHref) : undefined);

  const backButton = goBack ? (
    <Button variant="outline" onClick={goBack}>
      <ArrowLeft className="mr-2 size-4" />
      Back
    </Button>
  ) : undefined;

  /* ---------------------------------------------------------------------- */
  /* Validation                                                             */
  /* ---------------------------------------------------------------------- */

  if (!paymentId) {
    return (
      <Notice
        icon={<XCircle className="size-8 text-muted-foreground" />}
        title="Invalid payment ID"
        message="A valid payment identifier is required to open this page."
        actions={backButton}
      />
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Loading                                                                */
  /* ---------------------------------------------------------------------- */

  if (isLoading && !payment) {
    return <PageSkeleton />;
  }

  /* ---------------------------------------------------------------------- */
  /* Error                                                                  */
  /* ---------------------------------------------------------------------- */

  if (isError && !payment) {
    return (
      <Notice
        icon={<XCircle className="size-8 text-destructive" />}
        title="Unable to load payment"
        message={errorMessage(error)}
        actions={
          <>
            {backButton}

            <Button onClick={() => void refetch()}>
              <RefreshCw className="mr-2 size-4" />
              Try again
            </Button>
          </>
        }
      />
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Not found                                                              */
  /* ---------------------------------------------------------------------- */

  if (!payment) {
    return (
      <Notice
        icon={<FileText className="size-8 text-muted-foreground" />}
        title="Payment not found"
        message="The requested payment could not be found."
        actions={backButton}
      />
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Cash payment completion                                                */
  /* ---------------------------------------------------------------------- */

  async function handleCompleteCash() {
    if (isTaxpayer) {
      return;
    }

    try {
      await completeCash.mutateAsync(payment!.id);

      toast.success("Cash payment completed.");

      await refetch();
    } catch (e) {
      toast.error(errorMessage(e));
      throw e;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Render                                                                 */
  /* ---------------------------------------------------------------------- */

  return (
    <PaymentDetailView
      {...viewProps}
      payment={payment}
      onBack={goBack}
      onRefresh={() => void refetch()}
      isRefreshing={isFetching}
      onCompleteCash={isTaxpayer ? undefined : handleCompleteCash}
      isCompleting={isTaxpayer ? false : completeCash.isPending}
      completeError={
        isTaxpayer || !completeCash.isError
          ? null
          : errorMessage(completeCash.error)
      }
      openFile={openFile}
      isOpening={isOpening}
    />
  );
}