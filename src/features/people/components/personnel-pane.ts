'use client'

import { createContext, useContext } from 'react'

// Inside Personel's record pane (wide window, mouse; E3): the person record draws without its page frame.
export const PersonnelPane = createContext(false)
export const usePersonnelPane = () => useContext(PersonnelPane)
