import * as React from "react"
import { cn } from "@/lib/utils"

const ChatBubble = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-start gap-2",
      className
    )}
    {...props}
  />
))
ChatBubble.displayName = "ChatBubble"

const ChatBubbleAvatar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex-shrink-0",
      className
    )}
    {...props}
  />
))
ChatBubbleAvatar.displayName = "ChatBubbleAvatar"

const ChatBubbleMessage = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "sent" | "received"
  }
>(({ className, variant = "received", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "max-w-[80%] rounded-lg px-4 py-2",
      variant === "sent" 
        ? "bg-primary text-primary-foreground ml-auto" 
        : "bg-muted text-muted-foreground",
      className
    )}
    {...props}
  />
))
ChatBubbleMessage.displayName = "ChatBubbleMessage"

export { ChatBubble, ChatBubbleAvatar, ChatBubbleMessage }