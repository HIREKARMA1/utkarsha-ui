import { createPersistedList } from '@/lib/persisted-list'
import {
  MOCK_STUDENTS,
  MOCK_TEACHERS,
  type StudentRecord,
  type TeacherRecord,
} from '@/features/sections/mock-data'

const students = createPersistedList<StudentRecord>(
  'utkarsha.students.v1',
  MOCK_STUDENTS,
)
const teachers = createPersistedList<TeacherRecord>(
  'utkarsha.teachers.v1',
  MOCK_TEACHERS,
)

export const useStudents = students.useItems
export const deleteStudent = students.remove

export const useTeachers = teachers.useItems
export const deleteTeacher = teachers.remove
