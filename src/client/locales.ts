/** `settings.personality` namespace dictionaries (the personality page's copy). */

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'section.nav': '性格',
  'section.title': '性格',
  'section.description': '写入系统提示词，约束所有会话中模型的输出风格与行为。',
  'section.save': '保存',
  'section.saving': '保存中…',
  'section.save.failed': '保存失败，请重试',
  'section.save.succeeded': '保存成功',
  'section.unavailable': '当前无法编辑性格设置。',
} satisfies Record<string, string>

/** The settings.personality namespace key union. */
export type PersonalityKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'section.nav': 'Personality',
  'section.title': 'Personality',
  'section.description': 'Written into the system prompt to constrain model output across every session.',
  'section.save': 'Save',
  'section.saving': 'Saving…',
  'section.save.failed': 'Failed to save, please retry',
  'section.save.succeeded': 'Saved successfully',
  'section.unavailable': 'Personality settings are unavailable right now.',
} satisfies Record<PersonalityKey, string>
