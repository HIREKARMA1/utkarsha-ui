import { SectionHero } from '@/components/common/SectionHero'

interface DailyReportsHeroProps {
  programme?: string
}

function titleForProgramme(programme?: string) {
  if (programme === 'Yoga') return 'Yoga Daily Report'
  if (programme === 'Teacher') return 'Teacher Daily Report'
  if (programme === 'SRC') return 'SRC Daily Report'
  return 'Daily Reports'
}

function descriptionForProgramme(programme?: string) {
  if (programme === 'Yoga') {
    return 'Review and verify yoga session reports with photo proof from Yoga Teachers.'
  }
  if (programme === 'Teacher') {
    return 'Review and verify tuition class reports with attendance and photo proof.'
  }
  if (programme === 'SRC') {
    return 'Review and verify daily SRC worker updates across blocks and GPs.'
  }
  return 'Review and verify reports from Yoga Teachers, Tuition Teachers and SRC workers. Yoga/Teacher reports include photo proof.'
}

export function DailyReportsHero({ programme }: DailyReportsHeroProps) {
  return (
    <SectionHero
      title={titleForProgramme(programme)}
      description={descriptionForProgramme(programme)}
    />
  )
}
