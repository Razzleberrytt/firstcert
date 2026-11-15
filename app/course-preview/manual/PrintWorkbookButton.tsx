"use client";

export default function PrintWorkbookButton() {
  return <button className="course-primary" type="button" onClick={() => window.print()}>
    Print or save draft manual as PDF
  </button>;
}
