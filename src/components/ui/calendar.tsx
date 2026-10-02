"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker, type ChevronProps } from "react-day-picker";
import "react-day-picker/style.css";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

function CalendarChevron({ orientation, className }: ChevronProps) {
  if (orientation === "left") return <ChevronLeft className={cn("size-4", className)} />;
  if (orientation === "right") return <ChevronRight className={cn("size-4", className)} />;
  return <ChevronDown className={cn("size-4", className)} />;
}

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col gap-2",
        month: "flex flex-col gap-3",
        month_caption: "flex justify-center pt-1 relative items-center w-full",
        caption_label: "text-sm font-extrabold",
        dropdowns: "flex gap-1.5",
        dropdown: "rounded-full bg-ink/5 text-xs font-bold px-2 py-1 outline-none cursor-pointer",
        nav: "flex items-center gap-1 absolute right-0 top-0",
        button_previous: cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "size-7 px-0 rounded-full"
        ),
        button_next: cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "size-7 px-0 rounded-full"
        ),
        weekdays: "flex",
        weekday: "text-ink/40 rounded-md w-9 font-bold text-[0.7rem]",
        week: "flex w-full mt-1",
        day: "p-0 text-center text-sm rounded-full relative [&:has([aria-selected])]:bg-brand [&:has([aria-selected])]:text-white first:[&:has([aria-selected])]:rounded-full last:[&:has([aria-selected])]:rounded-full",
        day_button: cn(
          buttonVariants({ variant: "ghost" }),
          "size-9 p-0 font-bold rounded-full aria-selected:opacity-100 hover:bg-lilac"
        ),
        selected: "bg-brand text-white hover:bg-brand-deep rounded-full",
        today: "font-extrabold underline underline-offset-4 decoration-brand",
        outside: "text-ink/30 aria-selected:text-white",
        disabled: "text-ink/25 opacity-50",
        ...classNames,
      }}
      components={{ Chevron: CalendarChevron }}
      {...props}
    />
  );
}

export { Calendar };
