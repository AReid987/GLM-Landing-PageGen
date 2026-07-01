import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Send } from "lucide-react"

const ChatInput = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    value?: string
    onValueChange?: (value: string) => void
    onSend?: () => void
    placeholder?: string
  }
>(({ className, value = "", onValueChange, onSend, placeholder = "Type a message...", ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex items-center gap-2 border rounded-lg p-2",
      className
    )}
    {...props}
  >
    <input
      type="text"
      value={value}
      onChange={(e) => onValueChange?.(e.target.value)}
      placeholder={placeholder}
      className="flex-1 bg-transparent border-none outline-none text-sm"
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault()
          onSend?.()
        }
      }}
    />
    <Button 
      size="sm" 
      variant="ghost" 
      onClick={onSend}
      disabled={!value.trim()}
    >
      <Send className="w-4 h-4" />
    </Button>
  </div>
))
ChatInput.displayName = "ChatInput"

export { ChatInput }