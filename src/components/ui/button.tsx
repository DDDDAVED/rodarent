import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-navy text-white hover:bg-royal shadow-sm active:scale-[0.99]",
        secondary:
          "border border-border bg-white text-ink hover:bg-page-bg hover:border-navy/30",
        outline:
          "border border-navy/25 bg-transparent text-navy hover:bg-navy/5",
        accent:
          "bg-yellow text-deep-navy hover:brightness-95 shadow-sm font-bold active:scale-[0.99]",
        ghost: "bg-transparent text-ink hover:bg-navy/5",
        danger:
          "bg-danger text-white hover:bg-danger/90 shadow-sm",
        "outline-light":
          "border border-white/30 bg-white/10 text-white hover:bg-white/20",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { buttonVariants };
