"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getTeacher } from "@/lib/auth";
import { sql } from "@/lib/db";

// Every action here first checks that a teacher is logged in.
// Hiding the buttons is not enough: the check must happen on the server.
async function requireTeacher() {
  const teacher = await getTeacher();
  if (!teacher) redirect("/login");
  return teacher;
}

function readExam(formData: FormData) {
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 80);
  const className = String(formData.get("class_name") ?? "").trim().slice(0, 40);
  const examDate = String(formData.get("exam_date") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 500);
  if (!subject || !className || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) return null;
  return { subject, className, examDate, notes };
}

export async function addExam(formData: FormData) {
  const teacher = await requireTeacher();
  const exam = readExam(formData);
  if (!exam) return;
  await sql`
    insert into exams (subject, class_name, exam_date, notes, updated_by)
    values (${exam.subject}, ${exam.className}, ${exam.examDate}, ${exam.notes}, ${teacher.name})`;
  revalidatePath("/exams");
}

export async function updateExam(formData: FormData) {
  const teacher = await requireTeacher();
  const id = Number(formData.get("id"));
  const exam = readExam(formData);
  if (!exam || !Number.isInteger(id)) return;
  await sql`
    update exams
    set subject = ${exam.subject}, class_name = ${exam.className},
        exam_date = ${exam.examDate}, notes = ${exam.notes}, updated_by = ${teacher.name}
    where id = ${id}`;
  revalidatePath("/exams");
}

export async function deleteExam(formData: FormData) {
  await requireTeacher();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  await sql`delete from exams where id = ${id}`;
  revalidatePath("/exams");
}
