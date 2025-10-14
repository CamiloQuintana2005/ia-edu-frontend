import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root' 
})
export class IaService {
  private baseUrl = 'https://ia-edu-backend.onrender.com'; // o la URL de tu backend

  constructor(private http: HttpClient) { }

  generate(topic: string, count: number): Observable<any> {
    // Construimos un prompt que fuerce solo MCQ
    const prompt = `
Genera exactamente ${count} preguntas de tipo Multiple Choice sobre el tema "${topic}".
- Cada pregunta debe tener 4 opciones.
- Solo preguntas Multiple Choice (NO true/false, NO preguntas abiertas, NO completar espacios).
- Devuelve un JSON con este formato EXACTO:
[
  {
    "id": 1,
    "question": "Texto de la pregunta",
    "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
    "answer": "Opción correcta"
  }
]
Asegúrate de que cada pregunta tenga 4 opciones y una respuesta correcta clara.
`;

return this.http.post(`${this.baseUrl}/generate`, { topic, count });
}  
}
