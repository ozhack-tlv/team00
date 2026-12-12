import Link from "next/link";
import { Label, TopBar } from "@/components/Brand";
import { LoginForm } from "./LoginForm";

// כניסת מורים: התחברות או הרשמה עם אימייל וסיסמה (Neon Auth).
export default function LoginPage() {
  return (
    <>
      <TopBar path="/login" />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-6 py-16">
        <section className="flex flex-col gap-3">
          <Label>TEACHERS</Label>
          <h1 className="text-4xl font-bold">כניסת מורים</h1>
          <p className="text-muted">רק מורים מחוברים יכולים להוסיף, לערוך ולמחוק מבחנים.</p>
        </section>
        <LoginForm />
        <Link href="/exams" className="text-sm text-muted underline">
          חזרה ללוח המבחנים
        </Link>
      </main>
    </>
  );
}
