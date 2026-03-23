import { AnimatePresence, motion } from "framer-motion";

interface LoginPromptProps {
  show: boolean;
}

export function LoginPrompt({ show }: LoginPromptProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="absolute top-2 left-0 right-0 flex justify-start px-2 pointer-events-none z-50"
          data-testid="login-prompt"
        >
          <div className="relative bg-foreground text-background text-sm font-medium px-3 py-2 rounded-lg shadow-lg max-w-[200px]">
            Sign in to vote!
            {/* Arrow pointing up-left toward the login icon */}
            <span
              className="absolute -top-2 left-3 w-0 h-0"
              style={{
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderBottom: "8px solid currentColor",
              }}
              aria-hidden="true"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
