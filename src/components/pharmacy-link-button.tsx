import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { track } from "@/lib/analytics";

type Props = {
  url: string | null | undefined;
  pharmacyName: string;
  medicineName: string;
  outOfStock?: boolean;
  label?: string;
  className?: string;
  size?: "sm" | "default";
};

/**
 * Renders a real anchor to the pharmacy's product page when a link exists,
 * and a disabled button with a "Link unavailable" tooltip when it doesn't.
 */
export function PharmacyLinkButton({
  url,
  pharmacyName,
  medicineName,
  outOfStock = false,
  label = "View",
  className = "mt-3 w-full",
  size = "sm",
}: Props) {
  const unavailable = !url || outOfStock;

  if (unavailable) {
    return (
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span className={className.includes("w-full") ? "mt-3 block w-full" : "inline-block"}>
              <Button
                type="button"
                variant="outline"
                size={size}
                disabled
                aria-label={
                  outOfStock
                    ? `${medicineName} is out of stock at ${pharmacyName}`
                    : `Link unavailable for ${medicineName} at ${pharmacyName}`
                }
                className={`${className.replace("mt-3", "")} rounded-xl`}
              >
                {label} <ExternalLink className="size-3.5" aria-hidden="true" />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent>{outOfStock ? "Out of stock" : "Link unavailable"}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <Button
      asChild
      variant="outline"
      size={size}
      className={`${className} cursor-pointer rounded-xl transition-transform hover:scale-[1.02] hover:border-primary hover:text-primary hover:shadow-soft focus-visible:ring-2 focus-visible:ring-ring`}
    >
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${medicineName} at ${pharmacyName} (opens in a new tab)`}
        onClick={() =>
          track("pharmacy_link_opened", { pharmacy: pharmacyName, medicine: medicineName })
        }
      >
        {label} <ExternalLink className="size-3.5" aria-hidden="true" />
      </a>
    </Button>
  );
}
