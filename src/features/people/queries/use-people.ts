'use client'

import { useQuery } from '@tanstack/react-query'
import { peopleKeys } from './people-keys'
import type { PersonDto } from '@/features/people/types'
import { apiFetch } from '@/lib/api-client'

export function fetchPeople(department: string): Promise<PersonDto[]> {
  return apiFetch<PersonDto[]>(`/api/people?department=${department}`)
}

export function usePeople(department: string) {
  return useQuery({ queryKey: peopleKeys.list(department), queryFn: () => fetchPeople(department) })
}
