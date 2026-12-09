export const FAMILY_MEMBERS = [
  { id: 'sofia', name: 'Sofia', color: '#D783A2' },
  { id: 'robert', name: 'Robert', color: '#6E9BC6' },
  { id: 'mama', name: 'Mama', color: '#86A58C' },
  { id: 'papa', name: 'Papa', color: '#D9954F' },
] as const

export type FamilyMemberId = string

export const FAMILY_EVENT_COLOR = '#768875'
export const UNASSIGNED_EVENT_COLOR = '#A5A89E'

export const CALENDAR_CATEGORIES = [
  { id: 'family', label: 'Familie' },
  { id: 'school', label: 'Schule' },
  { id: 'work', label: 'Arbeit' },
  { id: 'health', label: 'Gesundheit' },
  { id: 'leisure', label: 'Freizeit' },
  { id: 'sport', label: 'Sport' },
  { id: 'other', label: 'Sonstiges' },
] as const

export function getFamilyMemberName(memberId: FamilyMemberId): string {
  const member = FAMILY_MEMBERS.find((item) => item.id === memberId)
  return member?.name ?? 'Unbekannt'
}

export function getEventParticipantLabel(
  memberIds: readonly FamilyMemberId[],
  isFamilyEvent: boolean,
): string {
  if (isFamilyEvent) return 'Ganze Familie'
  if (memberIds.length === 0) return 'Keine Person zugeordnet'
  return memberIds.map(getFamilyMemberName).join(', ')
}

export function getCalendarEventColors(
  memberIds: readonly FamilyMemberId[],
  isFamilyEvent: boolean,
): string[] {
  if (isFamilyEvent) return [FAMILY_EVENT_COLOR]

  const colors = memberIds.flatMap((memberId) => {
    const member = FAMILY_MEMBERS.find((item) => item.id === memberId)
    return member ? [member.color] : []
  })

  return colors.length > 0 ? colors : [UNASSIGNED_EVENT_COLOR]
}
