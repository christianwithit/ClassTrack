export interface CourseTemplate {
  template_id: string;
  university: string;
  program: string;
  semester: string;
  year: number;
  entries: TemplateEntry[];
  created_at: string;
  updated_at: string;
}

export interface TemplateEntry {
  course_code: string;
  course_name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  venue: string;
  instructor?: string;
}
