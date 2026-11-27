import type { ReactNode } from 'react'

type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  children: ReactNode // the label, shown before the switch
  className?: string
}

// The one on/off control used for every setting (Private, For sale, ...),
// so the same kind of choice always looks and works the same way.
export default function Switch({ checked, onChange, children, className }: SwitchProps) {
  return (
    <label className={['toggle', className].filter(Boolean).join(' ')}>
      <span>{children}</span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="toggle-track" aria-hidden="true" />
    </label>
  )
}
