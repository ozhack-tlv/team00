"use client";

import { useActionState, useState } from "react";
import { login, type LoginState } from "./actions";

const initial: LoginState = { error: null };
const input =
  "w-full border border-line bg-transparent px-3 py-2 text-paper placeholder:text-dim focus:border-mint focus:outline-none";

export function LoginForm() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [state, action, pending] = useActionState(login, initial);
  const signUp = mode === "sign-up";

  return (
    <form action={action} className="flex flex-col gap-4 border border-line p-6">
      <input type="hidden" name="mode" value={mode} />
      {signUp && (
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">שם מלא</span>
          <input name="name" required maxLength={80} autoComplete="name" className={input} />
        </label>
      )}
      <label className="flex flex-col gap-1">
        <span className="text-sm text-muted">אימייל</span>
        <input name="email" type="email" required dir="ltr" autoComplete="email" className={input} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm text-muted">סיסמה{signUp && " (8 תווים לפחות)"}</span>
        <input
          name="password"
          type="password"
          required
          minLength={signUp ? 8 : undefined}
          dir="ltr"
          autoComplete={signUp ? "new-password" : "current-password"}
          className={input}
        />
      </label>

      {state.error && (
        <p role="alert" className="text-sm text-ember">
          {state.error}
        </p>
      )}

      <button
        disabled={pending}
        className="w-fit border border-mint px-5 py-2 font-mono text-mint transition hover:bg-mint hover:text-ink disabled:opacity-50"
      >
        {pending ? "רגע..." : signUp ? "הרשמה" : "התחברות"}
      </button>

      <button
        type="button"
        onClick={() => setMode(signUp ? "sign-in" : "sign-up")}
        className="w-fit text-sm text-muted underline"
      >
        {signUp ? "יש לי כבר חשבון, להתחברות" : "מורה חדש/ה? להרשמה"}
      </button>
    </form>
  );
}
