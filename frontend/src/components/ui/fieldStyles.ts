/** Shared control styles so Input and Select look the same. */
export const CONTROL_CLASSES =
  'block w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm ' +
  'focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100'

export function controlStateClasses(hasError: boolean): string {
  return hasError
    ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
    : 'border-slate-300 focus:border-teal-500 focus:ring-teal-200'
}
