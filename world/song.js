

export const BEAT = 700; // ms
export const SECTION = 34; // beats of singing in a full section
export const REST = 10; // beats of silence between sections
export const CYCLE_S = ((SECTION + REST) * BEAT) / 1000; // seconds from one section's start to the next
export const SECTION_S = (SECTION * BEAT) / 1000; // seconds a full section sings
