"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type LoginState = { error: string | null };

// Sign in an existing teacher, or sign up a new one (mode = "sign-up").
export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const mode = String(formData.get("mode") ?? "sign-in");
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);

  if (!email || !password) return { error: "צריך למלא אימייל וסיסמה" };

  if (mode === "sign-up") {
    if (!name) return { error: "צריך למלא שם" };
    if (password.length < 8) return { error: "הסיסמה צריכה להיות באורך 8 תווים לפחות" };
    const { error } = await auth.signUp.email({ email, password, name });
    if (error) return { error: "ההרשמה נכשלה. אולי האימייל כבר רשום?" };
  } else {
    const { error } = await auth.signIn.email({ email, password });
    if (error) return { error: "האימייל או הסיסמה לא נכונים" };
  }

  revalidatePath("/exams");
  redirect("/exams");
}

export async function logout() {
  await auth.signOut();
  revalidatePath("/exams");
  redirect("/exams");
}
