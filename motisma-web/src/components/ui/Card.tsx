import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export default function Card({
  className,
  hover = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-[#E8E4DF] bg-white p-6 pixel-shadow",
        hover && "transition-all duration-200 pixel-shadow-hover hover:border-[#C3B1E1]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
