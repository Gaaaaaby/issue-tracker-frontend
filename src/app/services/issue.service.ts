import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Issue {
  id: number;
  title: string;
  description: string;
  priority: 'alta' | 'media' | 'baja';
  status: 'abierto' | 'en progreso' | 'completado';
  created_at: string;
}

export interface IssueSummary {
  total: number;
  abierto: number;
  en_progreso: number;
  completado: number;
}

@Injectable({ providedIn: 'root' })
export class IssueService {
  constructor(private http: HttpClient) {}

  private headers(token: string | null): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${token ?? ''}` });
  }

  list(token: string | null, status?: string, priority?: string): Observable<Issue[]> {
    let params = new HttpParams();
    if (status) {
      params = params.set('status', status);
    }
    if (priority) {
      params = params.set('priority', priority);
    }
    return this.http.get<Issue[]>(`${environment.apiUrl}/issues`, { headers: this.headers(token), params });
  }

  summary(token: string | null): Observable<IssueSummary> {
    return this.http.get<IssueSummary>(`${environment.apiUrl}/summary`, { headers: this.headers(token) });
  }

  create(token: string | null, data: { title: string; description: string; priority: string }): Observable<Issue> {
    return this.http.post<Issue>(`${environment.apiUrl}/issues`, data, { headers: this.headers(token) });
  }

  update(token: string | null, id: number, data: { status?: string; priority?: string }): Observable<Issue> {
    return this.http.patch<Issue>(`${environment.apiUrl}/issues/${id}`, data, { headers: this.headers(token) });
  }
}
