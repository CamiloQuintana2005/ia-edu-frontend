import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { IaService } from "./services/ia.service";

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.css"],
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  providers: [IaService],
})
export class AppComponent {
  topic: string = "Revolución Francesa";
  count: number = 5;
  exercises: any[] = [];
  loading = false;
  error = "";

  // mapa id -> respuesta del usuario (string)
  userAnswers: Record<string | number, string> = {};

  // resultados por pregunta después de comprobar
  results: { id: number; correct: boolean; correctAnswer: string }[] = [];

  score: number | null = null; // nota 0-10
  showResults = false;

  constructor(private ia: IaService) { }

  generar() {
    this.loading = true;
    this.error = "";
    this.exercises = [];
    this.userAnswers = {};
    this.results = [];
    this.score = null;
    this.showResults = false;

    this.ia.generate(this.topic, this.count).subscribe({
      next: (res: any) => {
        if (res && res.ok && Array.isArray(res.data)) {
          // Solo Multiple Choice: si no hay 4 opciones, fallback
          this.exercises = res.data.map((e: any, i: number) => ({
            id: e.id ?? i + 1,
            type: "MCQ",
            question: e.question ?? "",
            options:
              Array.isArray(e.options) && e.options.length === 4
                ? e.options
                : ["Opción A", "Opción B", "Opción C", "Opción D"],
            answer: e.answer ?? "",
          }));

          // reset answers
          this.userAnswers = {};
          this.results = [];
          this.score = null;
        } else {
          this.error = "Respuesta inesperada del backend.";
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err?.error?.error || err?.message || "Error en la petición";
        this.loading = false;
      },
    });
  }

  // Normaliza texto para comparar (case insensitive, trim)
  private normalize(a: any): string {
    if (a === null || a === undefined) return "";
    return String(a).trim().toLowerCase();
  }

  comprobar() {
    if (!this.exercises || this.exercises.length === 0) return;

    const total = this.exercises.length;
    let correctCount = 0;
    const results: { id: number; correct: boolean; correctAnswer: string }[] = [];

    for (const ex of this.exercises) {
      const id = ex.id;
      const userRaw = this.userAnswers[id];
      const correctRaw = ex.answer;
      const user = this.normalize(userRaw);
      const correct = this.normalize(correctRaw);

      let isCorrect = false;

      // Solo MCQ
      isCorrect = user !== "" && user === correct;

      if (isCorrect) correctCount++;
      results.push({ id, correct: isCorrect, correctAnswer: ex.answer ?? "" });
    }

    // Score scale 0-10 (rounded to one decimal)
    const rawScore = (correctCount / total) * 10;
    this.score = Math.round(rawScore * 10) / 10;
    this.results = results;
    this.showResults = true;

    // small UX: scroll to score
    setTimeout(() => {
      const el = document.getElementById("scorecard");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  }

  // Small helper to show correct answer nicely
  getCorrectAnswerFor(id: number) {
    const r = this.results.find((x) => x.id === id);
    return r ? r.correctAnswer : "";
  }

  resetResults() {
    this.results = [];
    this.score = null;
    this.showResults = false;
  }

  getResultClass(exId: number): any {
    const res = this.results.find(r => r.id === exId);
    return {
      correct: res?.correct === true,
      incorrect: res?.correct === false
    };
  }

  getResultLabel(exId: number): string {
    const res = this.results.find(r => r.id === exId);
    if (!res) return '';
    return res.correct ? '✅ Correcta' : '❌ Incorrecta';
  }

  getCorrectCount(): number {
    return this.results.filter(r => r.correct).length;
  }

  reiniciar() {
    // Elimina directamente las preguntas, respuestas y resultados
    this.exercises = [];
    this.userAnswers = {};
    this.results = [];
    this.showResults = false;
    this.score = null;
  }
}
