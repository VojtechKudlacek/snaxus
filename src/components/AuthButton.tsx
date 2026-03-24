import { signInWithGoogle, signOut } from "@/hooks/useAuth";
import { userAtom } from "@/store/snackStore";
import { useAtomValue } from "jotai";

interface AuthButtonProps {
  overlay?: boolean;
}

export function AuthButton({ overlay = false }: AuthButtonProps) {
  const user = useAtomValue(userAtom);

  if (user) {
    return (
      <button
        type="button"
        onClick={() => {
          if (window.confirm("Sign out?")) signOut();
        }}
        aria-label="Sign out"
        title={`Signed in as ${user.email ?? "user"}`}
        className="w-8 h-8 rounded-full overflow-hidden border border-white/40 hover:opacity-80 transition-opacity"
      >
        {user.user_metadata?.avatar_url ? (
          <img
            src={user.user_metadata.avatar_url as string}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="w-full h-full flex items-center justify-center bg-muted text-xs font-medium text-muted-foreground">
            {(user.email?.[0] ?? "U").toUpperCase()}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={signInWithGoogle}
      aria-label="Sign in with Google"
      className={`text-sm font-medium transition-colors ${overlay ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}
    >
      👤
    </button>
  );
}
