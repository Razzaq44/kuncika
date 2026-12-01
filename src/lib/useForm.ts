import { useRef, useState, type FormEvent } from 'react'

export type Errors<K extends string> = Partial<Record<K, string>>

export function useForm<K extends string>(initial: Record<K, string>, validate: (values: Record<K, string>) => Errors<K>) {
  const [values, setValues] = useState(initial)
  const [touched, setTouched] = useState<Partial<Record<K, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [server, setServer] = useState<Errors<K>>({})
  const formRef = useRef<HTMLFormElement | null>(null)
  const problems = validate(values)

  const error = (name: K): string | undefined => server[name] ?? (touched[name] || submitted ? problems[name] : undefined)

  const bind = (name: K) => ({
    name,
    value: values[name],
    error: error(name),
    onChange: (value: string) => {
      setValues((current) => ({ ...current, [name]: value }))
      setServer((current) => {
        const next = { ...current }
        delete next[name]
        return next
      })
    },
    onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
  })

  const submit = (action: (values: Record<K, string>) => Promise<void> | void) => async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    formRef.current = form
    setSubmitted(true)
    if (Object.values(validate(values)).some(Boolean)) {
      focusInvalid(form)
      return
    }
    await action(values)
  }

  return { values, bind, submit, setServerErrors: (errors: Errors<K>) => {
      setServer(errors)
      if (formRef.current) focusInvalid(formRef.current)
    }, setValue: (name: K, value: string) => setValues((current) => ({ ...current, [name]: value })) }
}

function focusInvalid(form: HTMLFormElement) {
  setTimeout(() => {
    const target = form.querySelector<HTMLElement>('[aria-invalid="true"]')
    target?.scrollIntoView?.({ block: 'center' })
    target?.focus({ preventScroll: true })
  }, 0)
}
