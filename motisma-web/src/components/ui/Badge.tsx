import { cn } from "@/lib/utils/cn";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-[#E8DFF5] text-[#9B7FC7]",
  success: "bg-[#D4F5E6] text-[#6BC4A6]",
  warning: "bg-[#FFE4CC] text-[#F4A261]",
  danger: "bg-red-100 text-red-600",
  info: "bg-[#D4F5E6] text-[#6BC4A6]",
};

export default function Badge({
  children,
  variant = "default",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2.5 py-0.5 text-xs font-medium",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
