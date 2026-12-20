import "katex/dist/katex.min.css"
import katex from "katex"

export function MathExpression({ source }: { source: string }) {
  return (
    <span
      className="inline-block max-w-full overflow-x-auto py-1 align-middle"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(source, {
          throwOnError: true,
          trust: false,
        }),
      }}
    />
  )
}
