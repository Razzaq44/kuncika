import { Link } from '~nav'

const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g

export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(pattern).map((part, index) => {
        if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)
        if (!link) return part
        return link[2].startsWith('/') ? (
          <Link key={index} to={link[2]}>
            {link[1]}
          </Link>
        ) : (
          <a key={index} href={link[2]}>
            {link[1]}
          </a>
        )
      })}
    </>
  )
}
