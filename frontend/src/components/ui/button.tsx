import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Glossy 3D cobalt glass with specular bevel, frost-crack hover, and shatter burst.
        default:
          "btn-fill border-white/45 bg-gradient-to-b from-[#4B8BFF] via-[#185ADB] to-[#0F3A96] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.72),inset_0_-4px_0_rgba(9,28,74,0.48),0_12px_24px_-6px_rgba(24,90,219,0.52),0_4px_0_rgba(13,42,107,0.32)] hover:shadow-[inset_0_2px_0_rgba(255,255,255,0.88),inset_0_-4px_0_rgba(9,28,74,0.48),0_18px_34px_-6px_rgba(24,90,219,0.65),0_5px_0_rgba(13,42,107,0.34)] hover:text-white",
        outline:
          "btn-fill border-white/85 bg-gradient-to-b from-white/95 via-[#F4F8FF]/88 to-[#DCE8FF]/90 text-[#14202B] backdrop-blur-md shadow-[inset_0_2px_0_#ffffff,inset_0_-3.5px_0_rgba(24,90,219,0.2),0_10px_22px_-8px_rgba(20,32,43,0.2),0_3px_0_rgba(24,90,219,0.12)] hover:border-[#185ADB]/50 hover:text-[#185ADB] hover:shadow-[inset_0_2px_0_#ffffff,inset_0_-3.5px_0_rgba(24,90,219,0.28),0_14px_28px_-8px_rgba(24,90,219,0.32),0_4px_0_rgba(24,90,219,0.16)] aria-expanded:bg-blue-tint aria-expanded:text-blue-deep",
        secondary:
          "btn-fill border-white/80 bg-gradient-to-b from-[#EFF5FF] to-[#CFE0FF] text-[#1246B4] shadow-[inset_0_2px_0_#ffffff,inset_0_-3px_0_rgba(24,90,219,0.24),0_10px_20px_-8px_rgba(24,90,219,0.32)] hover:text-[#0D2A6B] aria-expanded:bg-blue-tint",
        // Accent is coral already, so it keeps its warm fill while inheriting glossy 3D glass depth.
        accent:
          "btn-fill border-white/40 bg-gradient-to-b from-[#FFA366] via-[#FF8A3D] to-[#E66B00] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),inset_0_-3px_0_rgba(124,45,18,0.35),0_10px_22px_-6px_rgba(255,121,0,0.45)] hover:text-white",
        ghost:
          "hover:bg-white hover:text-blue aria-expanded:bg-white aria-expanded:text-blue",
        // The marketing pill: the same frosted material as the navbar, with a
        // pastel hairline. No .btn-fill — the tangerine disc would fight it.
        glass:
          "btn-glass rounded-full border-transparent bg-transparent text-ink hover:text-ink aria-expanded:text-ink",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      suppressHydrationWarning
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
