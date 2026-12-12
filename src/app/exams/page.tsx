import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Label, TopBar } from "@/components/Brand";
import { getTeacher } from "@/lib/auth";
import { sql } from "@/lib/db";
import { logout } from "../login/actions";
import { addExam, deleteExam, updateExam } from "./actions";

// לוח המבחנים: כל אחד יכול לצפות, רק מורה מחובר/ת רואה את כפתורי העריכה.
// (ההרשאה נבדקת שוב בשרת, בקובץ actions.ts.)

type Exam = {
  id: number;
  subject: string;
  class_name: string;
  exam_date: string; // YYYY-MM-DD
  notes: string;
  updated_by: string;
};

const dateFormat = new Intl.DateTimeFormat("he-IL", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

const input =
  "w-full border border-line bg-transparent px-3 py-2 text-paper placeholder:text-dim focus:border-mint focus:outline-none";
const button =
  "w-fit border border-mint px-4 py-2 font-mono text-sm text-mint transition hover:bg-mint hover:text-ink";

export default function ExamsPage() {
  return (
    <>
      <TopBar path="/exams" />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-16">
        <section className="flex flex-col gap-3">
          <Label>EXAMS</Label>
          <h1 className="text-4xl font-bold">לוח המבחנים</h1>
        </section>
        <Suspense fallback={<p className="font-mono text-dim">טוען...</p>}>
          <Board />
        </Suspense>
      </main>
    </>
  );
}

async function Board() {
  await connection();
  const teacher = await getTeacher();
  const exams = (await sql`
    select id, subject, class_name, to_char(exam_date, 'YYYY-MM-DD') as exam_date, notes, updated_by
    from exams order by exam_date, id`) as Exam[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line p-4">
        {teacher ? (
          <>
            <p>
              שלום, <span className="font-bold text-mint">{teacher.name}</span>. אפשר לערוך מבחנים.
            </p>
            <form action={logout}>
              <button className="text-sm text-muted underline">התנתקות</button>
            </form>
          </>
        ) : (
          <>
            <p className="text-muted">מצב צפייה. רק מורים מחוברים יכולים לערוך.</p>
            <Link href="/login" className={button}>
              כניסת מורים
            </Link>
          </>
        )}
      </div>

      {teacher && (
        <form action={addExam} className="flex flex-col gap-3 border border-line p-6">
          <h2 className="text-xl font-bold">מבחן חדש</h2>
          <ExamFields />
          <button className={button}>הוספה</button>
        </form>
      )}

      {exams.length === 0 ? (
        <p className="text-dim">עדיין אין מבחנים בלוח.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line border-y border-line">
          {exams.map((exam) => (
            <li key={exam.id} className="flex flex-col gap-2 py-4">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span className="text-lg font-bold">{exam.subject}</span>
                <span className="text-mint">{exam.class_name}</span>
                <span className="text-muted">{dateFormat.format(new Date(exam.exam_date))}</span>
              </div>
              {exam.notes && <p className="text-muted">{exam.notes}</p>}
              {teacher && (
                <details>
                  <summary className="w-fit cursor-pointer text-sm text-muted underline">עריכה</summary>
                  <form action={updateExam} className="mt-3 flex flex-col gap-3 border border-line p-4">
                    <input type="hidden" name="id" value={exam.id} />
                    <ExamFields exam={exam} />
                    <div className="flex gap-3">
                      <button className={button}>שמירה</button>
                      <button
                        formAction={deleteExam}
                        formNoValidate
                        className="border border-ember px-4 py-2 font-mono text-sm text-ember transition hover:bg-ember hover:text-ink"
                      >
                        מחיקה
                      </button>
                    </div>
                  </form>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ExamFields({ exam }: { exam?: Exam }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          name="subject"
          required
          maxLength={80}
          placeholder="מקצוע"
          aria-label="מקצוע"
          defaultValue={exam?.subject}
          className={input}
        />
        <input
          name="class_name"
          required
          maxLength={40}
          placeholder="כיתה (למשל יא'3)"
          aria-label="כיתה"
          defaultValue={exam?.class_name}
          className={input}
        />
        <input
          name="exam_date"
          type="date"
          required
          aria-label="תאריך"
          defaultValue={exam?.exam_date}
          className={input}
        />
      </div>
      <input
        name="notes"
        maxLength={500}
        placeholder="הערות (חומר, חדר, שעה...)"
        aria-label="הערות"
        defaultValue={exam?.notes}
        className={input}
      />
    </>
  );
}
