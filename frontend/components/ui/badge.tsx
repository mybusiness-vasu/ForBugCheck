import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-lg border px-3 py-1 text-xs font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm hover:shadow-md",
        secondary: "border-amber-200/50 bg-amber-50 text-amber-700 hover:bg-amber-100",
        destructive: "border-transparent bg-gradient-to-r from-red-500 to-red-600 text-white shadow-sm hover:shadow-md",
        outline: "border-amber-300/50 text-amber-700 hover:bg-amber-50",
        success: "border-transparent bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-sm",
        warning: "border-transparent bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
